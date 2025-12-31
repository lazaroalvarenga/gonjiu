-- Migration: Invite System
-- Creates tables and fields for student invitation system

-- Add new fields to profiles table
ALTER TABLE profiles 
  ADD COLUMN IF NOT EXISTS invited_by UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS invite_code TEXT,
  ADD COLUMN IF NOT EXISTS is_lead BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS status TEXT CHECK (status IN ('pending', 'active', 'rejected', 'suspended')) DEFAULT 'pending';

-- Create indexes for new profile fields
CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
CREATE INDEX IF NOT EXISTS idx_profiles_invited_by ON profiles(invited_by);
CREATE INDEX IF NOT EXISTS idx_profiles_is_lead ON profiles(is_lead) WHERE is_lead = true;

-- Invites table
CREATE TABLE IF NOT EXISTS invites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  code TEXT UNIQUE NOT NULL,
  is_public BOOLEAN NOT NULL DEFAULT false,
  invite_type TEXT NOT NULL CHECK (invite_type IN ('student', 'lead', 'guardian')) DEFAULT 'student',
  student_email TEXT,
  student_phone TEXT,
  student_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  expires_at TIMESTAMPTZ,
  used_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('pending', 'used', 'expired', 'active')) DEFAULT 'pending',
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (is_public = true AND expires_at IS NULL) OR
    (is_public = false AND expires_at IS NOT NULL)
  )
);

CREATE INDEX idx_invites_code ON invites(code);
CREATE INDEX idx_invites_creator_id ON invites(creator_id);
CREATE INDEX idx_invites_status ON invites(status);
CREATE INDEX idx_invites_invite_type ON invites(invite_type);
CREATE INDEX idx_invites_student_id ON invites(student_id);
CREATE INDEX idx_invites_is_public ON invites(is_public);
CREATE INDEX idx_invites_company_public ON invites(company_id, is_public) WHERE is_public = true;

-- Only one active public invite per company
CREATE UNIQUE INDEX idx_invites_unique_public_per_company ON invites(company_id) 
  WHERE is_public = true AND status = 'active';

-- Pending registrations table
CREATE TABLE IF NOT EXISTS pending_registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invite_id UUID NOT NULL REFERENCES invites(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  
  -- Basic data (required)
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  birth_date DATE NOT NULL,
  password_hash TEXT NOT NULL,
  
  -- Complete data (optional, if full registration)
  cpf TEXT,
  rg TEXT,
  address_street TEXT,
  address_city TEXT,
  address_state TEXT,
  address_zip TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  medical_info TEXT,
  previous_experience TEXT,
  goals TEXT[],
  
  -- Guardian data (if minor)
  guardian_name TEXT,
  guardian_email TEXT,
  guardian_phone TEXT,
  guardian_cpf TEXT,
  guardian_existing_id UUID REFERENCES profiles(id),
  
  -- Metadata
  registration_type TEXT NOT NULL CHECK (registration_type IN ('quick', 'full')),
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'requested_info')) DEFAULT 'pending',
  approved_as TEXT CHECK (approved_as IN ('student', 'lead')),
  requested_info_at TIMESTAMPTZ,
  requested_info_message TEXT,
  rejection_reason TEXT,
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES profiles(id),
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(email, company_id)
);

CREATE INDEX idx_pending_registrations_status ON pending_registrations(status);
CREATE INDEX idx_pending_registrations_company_id ON pending_registrations(company_id);
CREATE INDEX idx_pending_registrations_invite_id ON pending_registrations(invite_id);

-- Registration requests table (for requesting more info)
CREATE TABLE IF NOT EXISTS registration_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  registration_id UUID NOT NULL REFERENCES pending_registrations(id) ON DELETE CASCADE,
  requested_fields TEXT[],
  message TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Invite analytics table
CREATE TABLE IF NOT EXISTS invite_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invite_id UUID NOT NULL REFERENCES invites(id) ON DELETE CASCADE,
  user_ip INET,
  user_agent TEXT,
  clicked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  registered_at TIMESTAMPTZ,
  registration_id UUID REFERENCES pending_registrations(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invite_analytics_invite_id ON invite_analytics(invite_id);
CREATE INDEX idx_invite_analytics_clicked_at ON invite_analytics(clicked_at);

-- Lead notes table
CREATE TABLE IF NOT EXISTS lead_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  tags TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_lead_notes_profile_id ON lead_notes(profile_id);
CREATE INDEX idx_lead_notes_admin_id ON lead_notes(admin_id);

-- Add trigger for updated_at on invites
CREATE OR REPLACE FUNCTION update_invites_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_invites_updated_at
  BEFORE UPDATE ON invites
  FOR EACH ROW
  EXECUTE FUNCTION update_invites_updated_at();

-- Add trigger for updated_at on pending_registrations
CREATE OR REPLACE FUNCTION update_pending_registrations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_pending_registrations_updated_at
  BEFORE UPDATE ON pending_registrations
  FOR EACH ROW
  EXECUTE FUNCTION update_pending_registrations_updated_at();

-- Add trigger for updated_at on lead_notes
CREATE OR REPLACE FUNCTION update_lead_notes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_lead_notes_updated_at
  BEFORE UPDATE ON lead_notes
  FOR EACH ROW
  EXECUTE FUNCTION update_lead_notes_updated_at();

