-- Script para popular graduações IBJJF para companies existentes
-- Uso: Execute este script no Supabase Studio ou via CLI:
--   supabase db execute -f scripts/populate-graduations.sql
-- 
-- OU execute apenas para uma company específica:
--   SELECT create_default_ibjjf_graduations('company-uuid-aqui');

-- Popular graduações para todas as companies que não têm graduações ainda
DO $$
DECLARE
  company_record RECORD;
  populated_count INTEGER := 0;
BEGIN
  FOR company_record IN SELECT id, name FROM companies LOOP
    -- Only create graduations if the company doesn't have any yet
    IF NOT EXISTS (
      SELECT 1 FROM graduation_levels WHERE company_id = company_record.id
    ) THEN
      PERFORM create_default_ibjjf_graduations(company_record.id);
      populated_count := populated_count + 1;
      RAISE NOTICE '✅ Graduações criadas para company: % (id: %)', company_record.name, company_record.id;
    ELSE
      RAISE NOTICE 'ℹ️  Company % já possui graduações, pulando...', company_record.name;
    END IF;
  END LOOP;
  
  IF populated_count > 0 THEN
    RAISE NOTICE '✅ Total de % companies populadas com graduações IBJJF', populated_count;
  ELSE
    RAISE NOTICE 'ℹ️  Nenhuma company precisava de graduações';
  END IF;
END $$;

-- Verificar resultado
SELECT 
  c.id,
  c.name,
  COUNT(gl.id) as graduation_levels_count
FROM companies c
LEFT JOIN graduation_levels gl ON gl.company_id = c.id
GROUP BY c.id, c.name
ORDER BY c.name;

