-- Add indexes for timeline queries
-- These indexes optimize the UNION query used for unified timeline

-- Index for check-ins timeline queries (profile_id + created_at DESC)
CREATE INDEX IF NOT EXISTS idx_check_ins_profile_created 
ON check_ins(profile_id, created_at DESC);

-- Index for graduation history timeline queries (profile_id + awarded_at DESC)
CREATE INDEX IF NOT EXISTS idx_graduation_history_profile_awarded 
ON profile_graduation_history(profile_id, awarded_at DESC);

-- Index for invoices timeline queries (via subscription -> profile)
-- Note: We'll query via subscription_id, but need to join to get profile_id
-- This index helps with the join
CREATE INDEX IF NOT EXISTS idx_invoices_subscription_updated 
ON invoices(subscription_id, updated_at DESC);

-- Index for subscriptions to profile lookup (for invoice timeline)
CREATE INDEX IF NOT EXISTS idx_subscriptions_profile_id_status 
ON subscriptions(profile_id, status);

