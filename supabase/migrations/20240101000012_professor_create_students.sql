-- Allow professors to create student profiles
-- Professors can create students but cannot update them (only admin can update)

CREATE POLICY "Professors can create student profiles"
  ON profiles FOR INSERT
  WITH CHECK (
    company_id = get_user_company_id() AND
    role = 'student' AND
    get_user_role() = 'professor'
  );

COMMENT ON POLICY "Professors can create student profiles" ON profiles IS 'Professors can create new student profiles in their company, but cannot update them (only admin can update)';

