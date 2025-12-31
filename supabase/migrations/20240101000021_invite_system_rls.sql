-- Row Level Security Policies for Invite System

-- Enable RLS on new tables
ALTER TABLE invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE pending_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE registration_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE invite_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_notes ENABLE ROW LEVEL SECURITY;

-- Invites policies
-- Admins and guardians can view invites for their company
CREATE POLICY "Users can view invites in their company"
  ON invites FOR SELECT
  USING (company_id = get_user_company_id());

-- Admins and guardians can create invites
CREATE POLICY "Admins and guardians can create invites"
  ON invites FOR INSERT
  WITH CHECK (
    company_id = get_user_company_id() AND
    creator_id = auth.uid() AND
    (get_user_role() = 'admin' OR get_user_role() = 'guardian')
  );

-- Admins can update invites (to regenerate public link, etc)
CREATE POLICY "Admins can update invites in their company"
  ON invites FOR UPDATE
  USING (
    company_id = get_user_company_id() AND
    get_user_role() = 'admin'
  );

-- Pending registrations policies
-- Admins can view all pending registrations in their company
CREATE POLICY "Admins can view pending registrations"
  ON pending_registrations FOR SELECT
  USING (
    company_id = get_user_company_id() AND
    get_user_role() = 'admin'
  );

-- Anyone with invite code can insert (during registration via web)
-- This is handled via API endpoint validation, but RLS allows it
CREATE POLICY "Allow insert pending registrations via API"
  ON pending_registrations FOR INSERT
  WITH CHECK (true); -- API will validate invite code and company

-- Admins can update pending registrations (approve, reject, etc)
CREATE POLICY "Admins can update pending registrations"
  ON pending_registrations FOR UPDATE
  USING (
    company_id = get_user_company_id() AND
    get_user_role() = 'admin'
  );

-- Registration requests policies
-- Admins can view and manage registration requests
CREATE POLICY "Admins can manage registration requests"
  ON registration_requests FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM pending_registrations pr
      WHERE pr.id = registration_requests.registration_id
      AND pr.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
  );

-- Invite analytics policies
-- Admins can view analytics for their company's invites
CREATE POLICY "Admins can view invite analytics"
  ON invite_analytics FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invites i
      WHERE i.id = invite_analytics.invite_id
      AND i.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
  );

-- Allow insert for tracking (handled by API)
CREATE POLICY "Allow insert invite analytics via API"
  ON invite_analytics FOR INSERT
  WITH CHECK (true); -- API validates invite

-- Lead notes policies
-- Admins can view and manage lead notes
CREATE POLICY "Admins can view lead notes"
  ON lead_notes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = lead_notes.profile_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
  );

CREATE POLICY "Admins can create lead notes"
  ON lead_notes FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = lead_notes.profile_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
    AND admin_id = auth.uid()
  );

CREATE POLICY "Admins can update lead notes"
  ON lead_notes FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = lead_notes.profile_id
      AND p.company_id = get_user_company_id()
      AND get_user_role() = 'admin'
    )
    AND admin_id = auth.uid()
  );

