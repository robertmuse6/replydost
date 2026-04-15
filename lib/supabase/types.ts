// Database types matching the schema in supabase/schema.sql
// Keep in sync with the schema. In a larger project, generate these with:
// npx supabase gen types typescript --project-id YOUR_PROJECT_ID

export type Plan = "free" | "pro" | "business";
export type Platform = "instagram" | "whatsapp" | "youtube";
export type MatchMode = "exact" | "contains";
export type DmStatus = "queued" | "sent" | "failed" | "rate_limited" | "limit_reached";
export type TestVariant = "A" | "B" | "C" | "D";

export interface User {
  id: string;
  clerk_id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  plan: Plan;
  plan_started_at: string | null;
  plan_expires_at: string | null;
  razorpay_subscription_id: string | null;
  razorpay_customer_id: string | null;
  dm_count_this_month: number;
  dm_count_reset_at: string;
  test_variant: TestVariant;
  created_at: string;
  updated_at: string;
}

export interface PlatformConnection {
  id: string;
  user_id: string;
  platform: Platform;
  platform_user_id: string;
  platform_username: string | null;
  platform_name: string | null;
  platform_avatar: string | null;
  access_token: string;
  token_expires_at: string | null;
  refresh_token: string | null;
  scopes: string[] | null;
  metadata: Record<string, unknown>;
  is_active: boolean;
  connected_at: string;
  updated_at: string;
}

export interface Automation {
  id: string;
  user_id: string;
  connection_id: string;
  post_id: string | null;
  post_url: string | null;
  post_thumbnail: string | null;
  trigger_keyword: string;
  match_mode: MatchMode;
  dm_template: string;
  include_url: string | null;
  total_dms_sent: number;
  total_dms_failed: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DmLog {
  id: string;
  automation_id: string | null;
  user_id: string;
  recipient_platform_id: string;
  recipient_username: string | null;
  message_text: string;
  status: DmStatus;
  error_message: string | null;
  queued_at: string;
  sent_at: string | null;
  created_at: string;
}

export interface WebhookEvent {
  id: string;
  platform: string;
  event_type: string;
  payload: Record<string, unknown>;
  processed: boolean;
  processed_at: string | null;
  error: string | null;
  created_at: string;
}

export interface Lead {
  id: string;
  user_id: string;
  automation_id: string | null;
  platform_user_id: string;
  platform_username: string | null;
  email: string | null;
  phone: string | null;
  collected_at: string;
}
