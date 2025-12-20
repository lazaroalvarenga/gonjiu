-- Seed file for Supabase Cloud
-- Execute this in the SQL Editor after applying migrations
-- This creates the initial company and test data

-- Create a test company (REQUIRED before creating any profiles)
INSERT INTO companies (id, name, pix_key) 
VALUES ('00000000-0000-0000-0000-000000000001', 'Academia Teste', 'test@academia.com')
ON CONFLICT (id) DO NOTHING;

-- Create graduation levels
INSERT INTO graduation_levels (id, company_id, name, belt_color, order_index) VALUES
  ('00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001', 'Branca', 'white', 1),
  ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001', 'Azul', 'blue', 2),
  ('00000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000001', 'Roxa', 'purple', 3),
  ('00000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-000000000001', 'Marrom', 'brown', 4),
  ('00000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000001', 'Preta', 'black', 5)
ON CONFLICT DO NOTHING;

-- Create a test product
INSERT INTO products (id, company_id, name, description, active) VALUES
  ('00000000-0000-0000-0000-000000000020', '00000000-0000-0000-0000-000000000001', 'Mensalidade Jiu-Jitsu', 'Plano mensal de Jiu-Jitsu', true)
ON CONFLICT DO NOTHING;

-- Create a test price (product_id deve corresponder ao product criado acima)
INSERT INTO prices (id, product_id, amount, currency, interval_type, active) VALUES
  ('00000000-0000-0000-0000-000000000030', '00000000-0000-0000-0000-000000000020', 15000, 'BRL', 'month', true)
ON CONFLICT DO NOTHING;

-- Create test classes
INSERT INTO classes (id, company_id, name, description, day_of_week, start_time, end_time, active) VALUES
  ('00000000-0000-0000-0000-000000000040', '00000000-0000-0000-0000-000000000001', 'Jiu-Jitsu Iniciantes', 'Aula para iniciantes', 1, '19:00:00', '20:30:00', true),
  ('00000000-0000-0000-0000-000000000041', '00000000-0000-0000-0000-000000000001', 'Jiu-Jitsu Avançado', 'Aula para alunos avançados', 3, '19:00:00', '20:30:00', true)
ON CONFLICT DO NOTHING;

-- Note: Profiles (users) should be created via Supabase Auth
-- After creating a user via auth, create a corresponding profile:
-- 
-- INSERT INTO profiles (id, company_id, role, full_name, email)
-- VALUES (
--   '<user-id-from-auth>',
--   '00000000-0000-0000-0000-000000000001',
--   'admin',
--   'Admin Teste',
--   'admin@test.com'
-- );

