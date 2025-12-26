-- Add instructor_note to profile_graduation_history
-- This allows instructors to add short notes (max 140 chars) when validating progress

-- Rename existing 'notes' column to 'instructor_note' if it exists, or add new column
DO $$
BEGIN
  -- Check if 'notes' column exists
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profile_graduation_history' 
    AND column_name = 'notes'
  ) THEN
    -- Rename existing column
    ALTER TABLE profile_graduation_history 
    RENAME COLUMN notes TO instructor_note;
    
    -- Add constraint for max length
    ALTER TABLE profile_graduation_history
    ADD CONSTRAINT instructor_note_max_length 
    CHECK (instructor_note IS NULL OR LENGTH(instructor_note) <= 140);
  ELSE
    -- Add new column
    ALTER TABLE profile_graduation_history
    ADD COLUMN instructor_note TEXT;
    
    -- Add constraint for max length
    ALTER TABLE profile_graduation_history
    ADD CONSTRAINT instructor_note_max_length 
    CHECK (instructor_note IS NULL OR LENGTH(instructor_note) <= 140);
  END IF;
END $$;

-- Add comment
COMMENT ON COLUMN profile_graduation_history.instructor_note IS 'Nota opcional do instrutor (máx. 140 caracteres) adicionada durante a validação de progressão.';

