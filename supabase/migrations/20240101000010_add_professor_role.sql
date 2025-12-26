-- Add 'professor' role to profiles table
-- Professor: Can manage classes and students, but no access to financial data

-- Update CHECK constraint to include 'professor'
ALTER TABLE profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('student', 'guardian', 'admin', 'professor'));

COMMENT ON COLUMN profiles.role IS 'User role: student, guardian, admin, or professor. Professor can manage classes and students but has no financial access.';

