-- =============================================================================
-- REPLYDOST DATABASE SCHEMA
-- Run this in Supabase SQL Editor: https://app.supabase.com → SQL Editor
-- =============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- USERS
-- Platform-agnostic. A user signs up for ReplyDost, then connects platforms.
-- =============================================================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_id TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    avatar_url TEXT,
    plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'business')),
    plan_started_at TIMESTAMPTZ,
    plan_expires_at TIMESTAMPTZ,
    -- Razorpay subscription tracking
    razorpay_subscription_id TEXT,
    razorpay_customer_id TEXT,
    -- DM usage tracking (free tier: 500/month)
    dm_count_this_month INTEGER DEFAULT 0,
    dm_count_reset_at TIMESTAMPTZ DEFAULT date_trunc('month', NOW()) + INTERVAL '1 month',
    -- A/B test variant for upgrade prompts (assigned randomly at sign-up)
    test_variant TEXT DEFAULT 'A' CHECK (test_variant IN ('A', 'B', 'C', 'D')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- PLATFORM CONNECTIONS
-- Designed for multi-platform: Instagram now, WhatsApp/YouTube later.
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('instagram', 'whatsapp', 'youtube')),
    platform_user_id TEXT NOT NULL,         -- IG numeric user ID
    platform_username TEXT,                  -- @handle (without @)
    platform_name TEXT,                      -- Display name
    platform_avatar TEXT,                    -- Profile pic URL
    -- Token storage (MUST be encrypted at rest — use Supabase Vault in production)
    access_token TEXT NOT NULL,
    token_expires_at TIMESTAMPTZ,
    refresh_token TEXT,
    scopes TEXT[],                           -- ['instagram_manage_messages', 'instagram_basic', ...]
    -- Additional platform-specific data
    metadata JSONB DEFAULT '{}',             -- { follower_count: 5000, page_id: "..." }
    is_active BOOLEAN DEFAULT true,
    connected_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, platform, platform_user_id)
);

-- =============================================================================
-- AUTOMATIONS
-- One automation = one keyword trigger on one post (or all posts).
-- =============================================================================
CREATE TABLE IF NOT EXISTS automations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    connection_id UUID REFERENCES platform_connections(id) ON DELETE CASCADE NOT NULL,
    -- Post targeting (NULL = applies to ALL new posts)
    post_id TEXT,
    post_url TEXT,
    post_thumbnail TEXT,
    -- Trigger configuration
    trigger_keyword TEXT NOT NULL,
    match_mode TEXT DEFAULT 'exact' CHECK (match_mode IN ('exact', 'contains')),
    -- DM configuration
    dm_template TEXT NOT NULL,               -- Supports {name} variable
    include_url TEXT,                        -- Optional URL to append
    -- Stats (denormalized for fast dashboard rendering)
    total_dms_sent INTEGER DEFAULT 0,
    total_dms_failed INTEGER DEFAULT 0,
    -- State
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- DM LOGS
-- Every DM attempt logged for debugging, analytics, and deduplication.
-- =============================================================================
CREATE TABLE IF NOT EXISTS dm_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    automation_id UUID REFERENCES automations(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    recipient_platform_id TEXT NOT NULL,     -- IG user ID of the commenter
    recipient_username TEXT,                  -- @handle of the commenter
    message_text TEXT NOT NULL,              -- Full message sent (includes footer if free)
    status TEXT DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'failed', 'rate_limited', 'limit_reached')),
    error_message TEXT,
    queued_at TIMESTAMPTZ DEFAULT NOW(),
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- WEBHOOK EVENTS
-- Raw log of all incoming Meta webhooks. Safety net for missed events.
-- =============================================================================
CREATE TABLE IF NOT EXISTS webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    platform TEXT NOT NULL DEFAULT 'instagram',
    event_type TEXT NOT NULL,                -- 'comment', 'story_reply', 'message'
    payload JSONB NOT NULL,
    processed BOOLEAN DEFAULT false,
    processed_at TIMESTAMPTZ,
    error TEXT,                              -- If processing failed, why
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- LEADS
-- Email/phone collected via DM flows (Phase 2 feature).
-- =============================================================================
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    automation_id UUID REFERENCES automations(id) ON DELETE SET NULL,
    platform_user_id TEXT NOT NULL,
    platform_username TEXT,
    email TEXT,
    phone TEXT,
    collected_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- INDEXES
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_users_clerk_id ON users(clerk_id);
CREATE INDEX IF NOT EXISTS idx_platform_connections_user ON platform_connections(user_id);
CREATE INDEX IF NOT EXISTS idx_platform_connections_platform_user ON platform_connections(platform, platform_user_id);
CREATE INDEX IF NOT EXISTS idx_automations_user ON automations(user_id);
CREATE INDEX IF NOT EXISTS idx_automations_post ON automations(post_id);
CREATE INDEX IF NOT EXISTS idx_automations_connection ON automations(connection_id);
CREATE INDEX IF NOT EXISTS idx_dm_logs_automation ON dm_logs(automation_id);
CREATE INDEX IF NOT EXISTS idx_dm_logs_user ON dm_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_dm_logs_status ON dm_logs(status);
CREATE INDEX IF NOT EXISTS idx_dm_logs_user_month ON dm_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dm_logs_dedup ON dm_logs(automation_id, recipient_platform_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_processed ON webhook_events(processed, created_at);

-- =============================================================================
-- UPDATED_AT TRIGGER
-- =============================================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER platform_connections_updated_at
    BEFORE UPDATE ON platform_connections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER automations_updated_at
    BEFORE UPDATE ON automations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =============================================================================
-- WAITLIST
-- Captures emails from the pricing page for Pro/Business plan interest.
-- No auth required to insert. No RLS — service role writes, nobody reads from client.
-- =============================================================================
CREATE TABLE IF NOT EXISTS waitlist (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    plan TEXT DEFAULT 'Pro' CHECK (plan IN ('Pro', 'Business')),
    source TEXT DEFAULT 'pricing_page',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist(email);
CREATE INDEX IF NOT EXISTS idx_waitlist_plan ON waitlist(plan);
