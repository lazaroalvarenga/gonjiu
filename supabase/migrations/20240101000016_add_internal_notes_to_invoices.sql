-- Add internal_note to invoices table
-- This allows admins to add internal notes that are not visible to students or guardians

ALTER TABLE invoices
ADD COLUMN internal_note TEXT;

-- Add comment
COMMENT ON COLUMN invoices.internal_note IS 'Nota interna visível apenas para admins, não para alunos ou responsáveis.';

-- Note: RLS policies will need to filter this field in the API layer
-- to ensure only admins can see internal_note

