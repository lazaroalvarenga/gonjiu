-- Add capacity to classes table
-- This allows limiting the number of students that can enroll in a class

ALTER TABLE classes
ADD COLUMN capacity INTEGER CHECK (capacity IS NULL OR capacity > 0);

-- Add comment
COMMENT ON COLUMN classes.capacity IS 'Número máximo de alunos permitidos na aula. NULL = sem limite.';

