-- =============================================================================
-- SUPABASE DATABASE FUNCTIONS
-- Run AFTER schema.sql. These are called from the queue consumer via supabase.rpc()
-- =============================================================================

-- Atomically increment total_dms_sent on an automation
CREATE OR REPLACE FUNCTION increment_automation_dms_sent(automation_id UUID)
RETURNS void AS $$
  UPDATE automations
  SET total_dms_sent = total_dms_sent + 1
  WHERE id = automation_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- Atomically increment total_dms_failed on an automation
CREATE OR REPLACE FUNCTION increment_automation_dms_failed(automation_id UUID)
RETURNS void AS $$
  UPDATE automations
  SET total_dms_failed = total_dms_failed + 1
  WHERE id = automation_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- Atomically increment dm_count_this_month on a user
CREATE OR REPLACE FUNCTION increment_user_dm_count(user_id UUID)
RETURNS void AS $$
  UPDATE users
  SET dm_count_this_month = dm_count_this_month + 1
  WHERE id = user_id;
$$ LANGUAGE sql SECURITY DEFINER;
