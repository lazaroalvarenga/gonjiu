-- Add emergency contact and medical notes fields to profiles table
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT,
  ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT,
  ADD COLUMN IF NOT EXISTS medical_notes TEXT;

-- Add constraint to ensure both emergency contact fields are provided together
ALTER TABLE profiles
  DROP CONSTRAINT IF EXISTS emergency_contact_complete_check;

ALTER TABLE profiles
  ADD CONSTRAINT emergency_contact_complete_check
  CHECK (
    (emergency_contact_name IS NULL AND emergency_contact_phone IS NULL) OR
    (emergency_contact_name IS NOT NULL AND emergency_contact_phone IS NOT NULL AND emergency_contact_name != '' AND emergency_contact_phone != '')
  );

-- Add comments for documentation
COMMENT ON COLUMN profiles.emergency_contact_name IS 'Nome ou apelido do contato de emergência do aluno';
COMMENT ON COLUMN profiles.emergency_contact_phone IS 'Telefone do contato de emergência do aluno';
COMMENT ON COLUMN profiles.medical_notes IS 'Observações médicas relevantes sobre o aluno';

