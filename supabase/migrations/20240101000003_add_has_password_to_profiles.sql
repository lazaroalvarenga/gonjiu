-- Add has_password field to profiles table
-- This tracks whether a user has set a password in Supabase Auth
-- Useful for determining login flow (first access vs regular login)

ALTER TABLE profiles
ADD COLUMN has_password BOOLEAN NOT NULL DEFAULT false;

-- Create index for faster lookups
CREATE INDEX idx_profiles_has_password ON profiles(has_password);

-- Add comment
COMMENT ON COLUMN profiles.has_password IS 'Indicates if user has a password set in auth.users. Used to determine login flow.';

