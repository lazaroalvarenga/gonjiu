-- RLS Policies for Professor Role
-- Professors can manage classes, class occurrences, check-ins, and view students
-- But NO access to financial data (invoices, subscriptions, products, prices)

-- Classes: Professors can manage (same as admin for classes)
CREATE POLICY "Professors can manage classes"
  ON classes FOR ALL
  USING (
    company_id = get_user_company_id() AND
    get_user_role() = 'professor'
  );

-- Class occurrences: Professors can manage
CREATE POLICY "Professors can manage class occurrences"
  ON class_occurrences FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM classes c
      WHERE c.id = class_occurrences.class_id
      AND c.company_id = get_user_company_id()
      AND get_user_role() = 'professor'
    )
  );

-- Check-ins: Professors can view and create (for any student in their company)
CREATE POLICY "Professors can view all check-ins in their company"
  ON check_ins FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = check_ins.profile_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'professor'
    )
  );

CREATE POLICY "Professors can create check-ins"
  ON check_ins FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = check_ins.profile_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'professor'
    )
  );

-- Profiles: Professors can view students in their company (read-only)
-- Note: Professors cannot create/update profiles (only admin can)
CREATE POLICY "Professors can view students in their company"
  ON profiles FOR SELECT
  USING (
    company_id = get_user_company_id() AND
    (role = 'student' OR id = auth.uid()) AND
    get_user_role() = 'professor'
  );

-- Graduation history: Professors can view and manage (can promote students)
CREATE POLICY "Professors can view graduation history in their company"
  ON profile_graduation_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = profile_graduation_history.profile_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'professor'
    )
  );

CREATE POLICY "Professors can manage graduation history"
  ON profile_graduation_history FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = profile_graduation_history.profile_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'professor'
    )
  );

-- Graduation levels: Professors can view (read-only)
-- Note: Only admin can manage graduation levels
-- (This is already covered by existing policy "Users can view graduation levels in their company")

-- Explicitly deny access to financial data for professors
-- (These policies already restrict to admin, so professors are automatically denied)

COMMENT ON POLICY "Professors can manage classes" ON classes IS 'Professors can create, update, and delete classes in their company';
COMMENT ON POLICY "Professors can manage class occurrences" ON class_occurrences IS 'Professors can create and manage class occurrences';
COMMENT ON POLICY "Professors can view all check-ins in their company" ON check_ins IS 'Professors can view all check-ins for students in their company';
COMMENT ON POLICY "Professors can create check-ins" ON check_ins IS 'Professors can create check-ins for any student in their company';
COMMENT ON POLICY "Professors can view students in their company" ON profiles IS 'Professors can view student profiles (read-only)';
COMMENT ON POLICY "Professors can manage graduation history" ON profile_graduation_history IS 'Professors can promote students and manage graduation history';

