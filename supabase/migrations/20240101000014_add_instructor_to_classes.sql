-- Add instructor_id to classes table
-- This allows assigning a professor/instructor to each class

ALTER TABLE classes
ADD COLUMN instructor_id UUID REFERENCES profiles(id) ON DELETE SET NULL;

-- Add index for performance
CREATE INDEX idx_classes_instructor_id ON classes(instructor_id);

-- Add comment
COMMENT ON COLUMN classes.instructor_id IS 'ID do instrutor/professor responsável pela aula. NULL = sem instrutor atribuído.';

-- RLS Policy: Professors can view classes assigned to them
-- Note: This policy is in addition to existing company-based policies
CREATE POLICY "Professors can view their assigned classes"
  ON classes FOR SELECT
  USING (
    company_id = get_user_company_id() AND
    (
      instructor_id = auth.uid() OR 
      get_user_role() IN ('admin', 'professor')
    )
  );

