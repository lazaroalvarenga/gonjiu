-- Migration: Expand graduation_levels for IBJJF (child + adult) and multi-sport support
-- This adds support for the complete IBJJF graduation system including:
-- - Child system: 13 levels (Branca, Cinza, Amarela, Laranja, Verde)
-- - Adult system: 28 levels (Branca, Azul, Roxa, Marrom, Preta with degrees)
-- Total: 41 graduation levels

-- Add new columns to graduation_levels table
ALTER TABLE graduation_levels 
  ADD COLUMN IF NOT EXISTS sport_type TEXT DEFAULT 'bjj',
  ADD COLUMN IF NOT EXISTS age_category TEXT DEFAULT 'adult',
  ADD COLUMN IF NOT EXISTS degree INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS min_age INTEGER,
  ADD COLUMN IF NOT EXISTS max_age INTEGER,
  ADD COLUMN IF NOT EXISTS min_time_months INTEGER,
  ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

-- Add constraints
ALTER TABLE graduation_levels 
  ADD CONSTRAINT check_age_category CHECK (age_category IN ('child', 'adult'));

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_graduation_levels_sport_type 
  ON graduation_levels(company_id, sport_type);

CREATE INDEX IF NOT EXISTS idx_graduation_levels_age_category 
  ON graduation_levels(company_id, age_category);

-- Add comments
COMMENT ON COLUMN graduation_levels.sport_type IS 'Sport type: bjj, muay_thai, boxe, etc.';
COMMENT ON COLUMN graduation_levels.age_category IS 'Age category: child (infantil) or adult (adulto)';
COMMENT ON COLUMN graduation_levels.degree IS 'Degree/level: child (0=linha branca, 1=sólida, 2=linha preta), adult (0=base, 1-4=degrees, 5-7=black)';
COMMENT ON COLUMN graduation_levels.min_age IS 'Minimum age required for this graduation level';
COMMENT ON COLUMN graduation_levels.max_age IS 'Maximum age allowed (for child system, ex: Verde max 15, then transitions to adult)';
COMMENT ON COLUMN graduation_levels.min_time_months IS 'Minimum time in months before advancing to next level';
COMMENT ON COLUMN graduation_levels.metadata IS 'Additional flexible metadata (JSONB): transition rules, etc.';

-- Function to create default IBJJF graduation levels (child + adult systems)
CREATE OR REPLACE FUNCTION create_default_ibjjf_graduations(company_uuid UUID)
RETURNS void AS $$
DECLARE
  order_idx INTEGER := 1;
BEGIN
  -- ==========================================
  -- SISTEMA INFANTIL (age_category = 'child')
  -- ==========================================
  
  -- Branca Infantil
  INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, max_age)
  VALUES (company_uuid, 'Branca', 'white', order_idx, 'bjj', 'child', 1, NULL, 15)
  ON CONFLICT (company_id, order_index) DO NOTHING;
  order_idx := order_idx + 1;
  
  -- Cinza (4-6 anos) - 3 níveis
  INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, max_age) VALUES
    (company_uuid, 'Cinza/Branca', 'gray', order_idx, 'bjj', 'child', 0, 4, 6),
    (company_uuid, 'Cinza', 'gray', order_idx + 1, 'bjj', 'child', 1, 4, 6),
    (company_uuid, 'Cinza/Preta', 'gray', order_idx + 2, 'bjj', 'child', 2, 4, 6)
  ON CONFLICT (company_id, order_index) DO NOTHING;
  order_idx := order_idx + 3;
  
  -- Amarela (7-15 anos) - 3 níveis
  INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, max_age) VALUES
    (company_uuid, 'Amarela/Branca', 'yellow', order_idx, 'bjj', 'child', 0, 7, 15),
    (company_uuid, 'Amarela', 'yellow', order_idx + 1, 'bjj', 'child', 1, 7, 15),
    (company_uuid, 'Amarela/Preta', 'yellow', order_idx + 2, 'bjj', 'child', 2, 7, 15)
  ON CONFLICT (company_id, order_index) DO NOTHING;
  order_idx := order_idx + 3;
  
  -- Laranja (10-15 anos) - 3 níveis
  INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, max_age) VALUES
    (company_uuid, 'Laranja/Branca', 'orange', order_idx, 'bjj', 'child', 0, 10, 15),
    (company_uuid, 'Laranja', 'orange', order_idx + 1, 'bjj', 'child', 1, 10, 15),
    (company_uuid, 'Laranja/Preta', 'orange', order_idx + 2, 'bjj', 'child', 2, 10, 15)
  ON CONFLICT (company_id, order_index) DO NOTHING;
  order_idx := order_idx + 3;
  
  -- Verde (13-15 anos) - 3 níveis (transição para Azul aos 16)
  INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, max_age, metadata) VALUES
    (company_uuid, 'Verde/Branca', 'green', order_idx, 'bjj', 'child', 0, 13, 15, '{"transition_to": "blue", "transition_age": 16}'::jsonb),
    (company_uuid, 'Verde', 'green', order_idx + 1, 'bjj', 'child', 1, 13, 15, '{"transition_to": "blue", "transition_age": 16}'::jsonb),
    (company_uuid, 'Verde/Preta', 'green', order_idx + 2, 'bjj', 'child', 2, 13, 15, '{"transition_to": "blue", "transition_age": 16}'::jsonb)
  ON CONFLICT (company_id, order_index) DO NOTHING;
  order_idx := order_idx + 3;
  
  -- ==========================================
  -- SISTEMA ADULTO (age_category = 'adult')
  -- ==========================================
  
  -- Branca Adulta (5 níveis: base + 4 graus)
  INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age) VALUES
    (company_uuid, 'Branca', 'white', order_idx, 'bjj', 'adult', 0, NULL),
    (company_uuid, 'Branca 1º grau', 'white', order_idx + 1, 'bjj', 'adult', 1, NULL),
    (company_uuid, 'Branca 2º grau', 'white', order_idx + 2, 'bjj', 'adult', 2, NULL),
    (company_uuid, 'Branca 3º grau', 'white', order_idx + 3, 'bjj', 'adult', 3, NULL),
    (company_uuid, 'Branca 4º grau', 'white', order_idx + 4, 'bjj', 'adult', 4, NULL)
  ON CONFLICT (company_id, order_index) DO NOTHING;
  order_idx := order_idx + 5;
  
  -- Azul (5 níveis, idade mínima 16, 24 meses para próxima)
  INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, min_time_months) VALUES
    (company_uuid, 'Azul', 'blue', order_idx, 'bjj', 'adult', 0, 16, NULL),
    (company_uuid, 'Azul 1º grau', 'blue', order_idx + 1, 'bjj', 'adult', 1, 16, NULL),
    (company_uuid, 'Azul 2º grau', 'blue', order_idx + 2, 'bjj', 'adult', 2, 16, NULL),
    (company_uuid, 'Azul 3º grau', 'blue', order_idx + 3, 'bjj', 'adult', 3, 16, NULL),
    (company_uuid, 'Azul 4º grau', 'blue', order_idx + 4, 'bjj', 'adult', 4, 16, 24)
  ON CONFLICT (company_id, order_index) DO NOTHING;
  order_idx := order_idx + 5;
  
  -- Roxa (5 níveis, idade mínima 16, 18 meses para próxima)
  INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, min_time_months) VALUES
    (company_uuid, 'Roxa', 'purple', order_idx, 'bjj', 'adult', 0, 16, NULL),
    (company_uuid, 'Roxa 1º grau', 'purple', order_idx + 1, 'bjj', 'adult', 1, 16, NULL),
    (company_uuid, 'Roxa 2º grau', 'purple', order_idx + 2, 'bjj', 'adult', 2, 16, NULL),
    (company_uuid, 'Roxa 3º grau', 'purple', order_idx + 3, 'bjj', 'adult', 3, 16, NULL),
    (company_uuid, 'Roxa 4º grau', 'purple', order_idx + 4, 'bjj', 'adult', 4, 16, 18)
  ON CONFLICT (company_id, order_index) DO NOTHING;
  order_idx := order_idx + 5;
  
  -- Marrom (5 níveis, idade mínima 18, 12 meses para próxima)
  INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, min_time_months) VALUES
    (company_uuid, 'Marrom', 'brown', order_idx, 'bjj', 'adult', 0, 18, NULL),
    (company_uuid, 'Marrom 1º grau', 'brown', order_idx + 1, 'bjj', 'adult', 1, 18, NULL),
    (company_uuid, 'Marrom 2º grau', 'brown', order_idx + 2, 'bjj', 'adult', 2, 18, NULL),
    (company_uuid, 'Marrom 3º grau', 'brown', order_idx + 3, 'bjj', 'adult', 3, 18, NULL),
    (company_uuid, 'Marrom 4º grau', 'brown', order_idx + 4, 'bjj', 'adult', 4, 18, 12)
  ON CONFLICT (company_id, order_index) DO NOTHING;
  order_idx := order_idx + 5;
  
  -- Preta (8 níveis, idade mínima 19)
  INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age) VALUES
    (company_uuid, 'Preta', 'black', order_idx, 'bjj', 'adult', 0, 19),
    (company_uuid, 'Preta 1º grau', 'black', order_idx + 1, 'bjj', 'adult', 1, 19),
    (company_uuid, 'Preta 2º grau', 'black', order_idx + 2, 'bjj', 'adult', 2, 19),
    (company_uuid, 'Preta 3º grau', 'black', order_idx + 3, 'bjj', 'adult', 3, 19),
    (company_uuid, 'Preta 4º grau', 'black', order_idx + 4, 'bjj', 'adult', 4, 19),
    (company_uuid, 'Preta 5º grau', 'black', order_idx + 5, 'bjj', 'adult', 5, 19),
    (company_uuid, 'Preta 6º grau', 'black', order_idx + 6, 'bjj', 'adult', 6, 19),
    (company_uuid, 'Preta 7º grau', 'black', order_idx + 7, 'bjj', 'adult', 7, 19)
  ON CONFLICT (company_id, order_index) DO NOTHING;
  
  -- Total: 41 níveis (13 infantis + 28 adultos)
END;
$$ LANGUAGE plpgsql;

-- Trigger to create default graduations when company is created
CREATE OR REPLACE FUNCTION on_company_created_create_graduations()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM create_default_ibjjf_graduations(NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger (only if it doesn't exist)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_create_default_ibjjf_graduations'
  ) THEN
    CREATE TRIGGER trigger_create_default_ibjjf_graduations
      AFTER INSERT ON companies
      FOR EACH ROW
      EXECUTE FUNCTION on_company_created_create_graduations();
  END IF;
END $$;

-- Populate graduations for existing companies (if any)
-- This ensures existing companies get the IBJJF graduation system
DO $$
DECLARE
  company_record RECORD;
BEGIN
  FOR company_record IN SELECT id FROM companies LOOP
    -- Only create graduations if the company doesn't have any yet
    IF NOT EXISTS (
      SELECT 1 FROM graduation_levels WHERE company_id = company_record.id
    ) THEN
      PERFORM create_default_ibjjf_graduations(company_record.id);
    END IF;
  END LOOP;
END $$;

