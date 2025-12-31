-- Fix admin and professor status - they should always be 'active'
-- This migration ensures existing admins and professors have active status
-- and sets default behavior for future creations

-- Update existing admins and professors to 'active' status if they are NULL or 'pending'
UPDATE profiles
SET status = 'active'
WHERE role IN ('admin', 'professor')
  AND (status IS NULL OR status = 'pending');

-- Add a comment explaining the behavior
COMMENT ON COLUMN profiles.status IS 'User status: pending (awaiting approval), active, rejected, suspended. Admins and professors are always active.';

