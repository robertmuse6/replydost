-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Run AFTER schema.sql. Ensures users can only see/modify their own data.
-- =============================================================================
-- IMPORTANT: This uses Clerk JWT tokens via Supabase. You must configure
-- Supabase to accept Clerk JWTs:
-- 1. Go to Supabase Dashboard → Settings → API → JWT Settings
-- 2. Add your Clerk JWKS endpoint:
--    https://YOUR_CLERK_DOMAIN/.well-known/jwks.json
-- 3. The JWT sub claim from Clerk = clerk_id in our users table.
-- =============================================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE automations ENABLE ROW LEVEL SECURITY;
ALTER TABLE dm_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Helper function: get the current user's internal UUID from their Clerk JWT
CREATE OR REPLACE FUNCTION get_current_user_id()
RETURNS UUID AS $$
  SELECT id FROM users WHERE clerk_id = auth.jwt() ->> 'sub'
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- =============================================================================
-- USERS TABLE POLICIES
-- =============================================================================
CREATE POLICY "Users can view their own record"
    ON users FOR SELECT
    USING (clerk_id = auth.jwt() ->> 'sub');

CREATE POLICY "Users can update their own record"
    ON users FOR UPDATE
    USING (clerk_id = auth.jwt() ->> 'sub');

-- Service role can insert (used by Clerk webhook to create users)
CREATE POLICY "Service role can insert users"
    ON users FOR INSERT
    WITH CHECK (true);  -- Restricted to service_role via Supabase client

-- =============================================================================
-- PLATFORM CONNECTIONS TABLE POLICIES
-- =============================================================================
CREATE POLICY "Users can view their own connections"
    ON platform_connections FOR SELECT
    USING (user_id = get_current_user_id());

CREATE POLICY "Users can insert their own connections"
    ON platform_connections FOR INSERT
    WITH CHECK (user_id = get_current_user_id());

CREATE POLICY "Users can update their own connections"
    ON platform_connections FOR UPDATE
    USING (user_id = get_current_user_id());

CREATE POLICY "Users can delete their own connections"
    ON platform_connections FOR DELETE
    USING (user_id = get_current_user_id());

-- =============================================================================
-- AUTOMATIONS TABLE POLICIES
-- =============================================================================
CREATE POLICY "Users can view their own automations"
    ON automations FOR SELECT
    USING (user_id = get_current_user_id());

CREATE POLICY "Users can insert their own automations"
    ON automations FOR INSERT
    WITH CHECK (user_id = get_current_user_id());

CREATE POLICY "Users can update their own automations"
    ON automations FOR UPDATE
    USING (user_id = get_current_user_id());

CREATE POLICY "Users can delete their own automations"
    ON automations FOR DELETE
    USING (user_id = get_current_user_id());

-- =============================================================================
-- DM LOGS TABLE POLICIES
-- =============================================================================
CREATE POLICY "Users can view their own DM logs"
    ON dm_logs FOR SELECT
    USING (user_id = get_current_user_id());

-- DM logs are inserted by server-side code (service role), not by users directly
-- No INSERT policy needed for anon/authenticated role

-- =============================================================================
-- WEBHOOK EVENTS — server-side only, no user access
-- =============================================================================
-- No policies needed — only accessed via service_role key

-- =============================================================================
-- LEADS TABLE POLICIES
-- =============================================================================
CREATE POLICY "Users can view their own leads"
    ON leads FOR SELECT
    USING (user_id = get_current_user_id());
