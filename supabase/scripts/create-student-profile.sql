-- ============================================
-- Script para criar perfil de aluno
-- Email: lazaro+aluno@gonjiu.com
-- ============================================

-- 1. Primeiro, descubra o company_id do seu perfil admin:
-- SELECT company_id FROM profiles WHERE email = 'lazaro@gonjiu.com';

-- 2. Execute esta query:

INSERT INTO profiles (
  id,
  company_id,
  role,
  full_name,
  email,
  phone,
  birth_date,
  avatar_url
)
SELECT 
  au.id,
  (SELECT company_id FROM profiles WHERE email = 'lazaro@gonjiu.com' LIMIT 1) as company_id,
  'student',
  'Aluno Teste',  -- AJUSTE: Coloque o nome do aluno aqui
  'lazaro+aluno@gonjiu.com',
  NULL,  -- AJUSTE: Telefone se tiver (ex: '11999998888')
  NULL,  -- AJUSTE: Data de nascimento se tiver (ex: '2010-01-15')
  NULL   -- Avatar URL (opcional)
FROM auth.users au
WHERE au.email = 'lazaro+aluno@gonjiu.com'
  AND NOT EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = au.id
  )
RETURNING *;

-- ============================================
-- Verificar se foi criado:
-- ============================================
-- SELECT * FROM profiles WHERE email = 'lazaro+aluno@gonjiu.com';
