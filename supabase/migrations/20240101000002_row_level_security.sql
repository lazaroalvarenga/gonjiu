-- Row Level Security Policies

-- Enable RLS on all tables
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE graduation_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_graduation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_occurrences ENABLE ROW LEVEL SECURITY;
ALTER TABLE check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Helper function to get user's company_id
CREATE OR REPLACE FUNCTION get_user_company_id()
RETURNS UUID AS $$
  SELECT company_id FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function to get user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function to check if user is guardian of student
CREATE OR REPLACE FUNCTION is_guardian_of(student_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profile_guardians
    WHERE guardian_id = auth.uid() AND profile_guardians.student_id = is_guardian_of.student_id
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Companies policies
CREATE POLICY "Users can view their own company"
  ON companies FOR SELECT
  USING (id = get_user_company_id());

CREATE POLICY "Admins can update their company"
  ON companies FOR UPDATE
  USING (id = get_user_company_id() AND get_user_role() = 'admin');

-- Profiles policies
CREATE POLICY "Users can view profiles in their company"
  ON profiles FOR SELECT
  USING (company_id = get_user_company_id());

CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Guardians can view their students"
  ON profiles FOR SELECT
  USING (
    company_id = get_user_company_id() AND
    (id = auth.uid() OR is_guardian_of(id))
  );

CREATE POLICY "Admins can insert profiles"
  ON profiles FOR INSERT
  WITH CHECK (
    company_id = get_user_company_id() AND
    get_user_role() = 'admin'
  );

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Admins can update any profile in their company"
  ON profiles FOR UPDATE
  USING (
    company_id = get_user_company_id() AND
    get_user_role() = 'admin'
  );

-- Profile guardians policies
CREATE POLICY "Users can view guardian relationships in their company"
  ON profile_guardians FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = profile_guardians.guardian_id
      AND p.company_id = get_user_company_id()
    )
  );

CREATE POLICY "Guardians can view their own relationships"
  ON profile_guardians FOR SELECT
  USING (guardian_id = auth.uid() OR student_id = auth.uid());

CREATE POLICY "Admins can manage guardian relationships"
  ON profile_guardians FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = profile_guardians.guardian_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
  );

-- Graduation levels policies
CREATE POLICY "Users can view graduation levels in their company"
  ON graduation_levels FOR SELECT
  USING (company_id = get_user_company_id());

CREATE POLICY "Admins can manage graduation levels"
  ON graduation_levels FOR ALL
  USING (
    company_id = get_user_company_id() AND
    get_user_role() = 'admin'
  );

-- Profile graduation history policies
CREATE POLICY "Users can view graduation history in their company"
  ON profile_graduation_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = profile_graduation_history.profile_id
      AND p.company_id = get_user_company_id()
    )
  );

CREATE POLICY "Users can view their own graduation history"
  ON profile_graduation_history FOR SELECT
  USING (profile_id = auth.uid());

CREATE POLICY "Guardians can view their students' graduation history"
  ON profile_graduation_history FOR SELECT
  USING (is_guardian_of(profile_id));

CREATE POLICY "Admins can manage graduation history"
  ON profile_graduation_history FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = profile_graduation_history.profile_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
  );

-- Products policies
CREATE POLICY "Users can view products in their company"
  ON products FOR SELECT
  USING (company_id = get_user_company_id());

CREATE POLICY "Admins can manage products"
  ON products FOR ALL
  USING (
    company_id = get_user_company_id() AND
    get_user_role() = 'admin'
  );

-- Prices policies
CREATE POLICY "Users can view prices in their company"
  ON prices FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM products p
      WHERE p.id = prices.product_id
      AND p.company_id = get_user_company_id()
    )
  );

CREATE POLICY "Admins can manage prices"
  ON prices FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM products p
      WHERE p.id = prices.product_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
  );

-- Subscriptions policies
CREATE POLICY "Users can view subscriptions in their company"
  ON subscriptions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = subscriptions.profile_id
      AND p.company_id = get_user_company_id()
    )
  );

CREATE POLICY "Users can view their own subscriptions"
  ON subscriptions FOR SELECT
  USING (profile_id = auth.uid());

CREATE POLICY "Guardians can view their students' subscriptions"
  ON subscriptions FOR SELECT
  USING (is_guardian_of(profile_id));

CREATE POLICY "Admins can manage subscriptions"
  ON subscriptions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = subscriptions.profile_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
  );

-- Classes policies
CREATE POLICY "Users can view classes in their company"
  ON classes FOR SELECT
  USING (company_id = get_user_company_id());

CREATE POLICY "Admins can manage classes"
  ON classes FOR ALL
  USING (
    company_id = get_user_company_id() AND
    get_user_role() = 'admin'
  );

-- Class occurrences policies
CREATE POLICY "Users can view class occurrences in their company"
  ON class_occurrences FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM classes c
      WHERE c.id = class_occurrences.class_id
      AND c.company_id = get_user_company_id()
    )
  );

CREATE POLICY "Admins can manage class occurrences"
  ON class_occurrences FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM classes c
      WHERE c.id = class_occurrences.class_id
      AND c.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
  );

-- Check-ins policies
CREATE POLICY "Students can view their own check-ins"
  ON check_ins FOR SELECT
  USING (profile_id = auth.uid());

CREATE POLICY "Guardians can view their students' check-ins"
  ON check_ins FOR SELECT
  USING (is_guardian_of(profile_id));

CREATE POLICY "Admins can view all check-ins in their company"
  ON check_ins FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = check_ins.profile_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
  );

CREATE POLICY "Students can create their own check-ins"
  ON check_ins FOR INSERT
  WITH CHECK (
    profile_id = auth.uid() AND
    get_user_role() = 'student'
  );

CREATE POLICY "Admins can create check-ins"
  ON check_ins FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = check_ins.profile_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
  );

-- Invoices policies
CREATE POLICY "Users can view invoices in their company"
  ON invoices FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM subscriptions s
      JOIN profiles p ON p.id = s.profile_id
      WHERE s.id = invoices.subscription_id
      AND p.company_id = get_user_company_id()
    )
  );

CREATE POLICY "Users can view their own invoices"
  ON invoices FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM subscriptions s
      WHERE s.id = invoices.subscription_id
      AND s.profile_id = auth.uid()
    )
  );

CREATE POLICY "Guardians can view their students' invoices"
  ON invoices FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM subscriptions s
      WHERE s.id = invoices.subscription_id
      AND is_guardian_of(s.profile_id)
    )
  );

CREATE POLICY "Admins can update invoices"
  ON invoices FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM subscriptions s
      JOIN profiles p ON p.id = s.profile_id
      WHERE s.id = invoices.subscription_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
  );

-- Guardians can mark payment as confirmed (informativo, não quita)
-- Note: Guardians cannot change invoice status, only payment info
-- This is enforced at the application level (API), not in RLS
CREATE POLICY "Guardians can update invoice payment info"
  ON invoices FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM subscriptions s
      WHERE s.id = invoices.subscription_id
      AND is_guardian_of(s.profile_id)
      AND get_user_role() = 'guardian'
    )
  );

