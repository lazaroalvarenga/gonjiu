-- ============================================
-- Script para popular dados de teste
-- Torna a experiência mais tangível para testes
-- ============================================
-- 
-- PRÉ-REQUISITOS:
-- 1. Ter um perfil admin criado (ex: lazaro@gonjiu.com)
-- 2. Ter um perfil aluno criado (ex: lazaro+aluno@gonjiu.com)
-- 
-- USO:
-- Execute este script no SQL Editor do Supabase
-- ============================================

-- Variáveis (ajuste conforme necessário)
DO $$
DECLARE
  v_company_id UUID;
  v_admin_id UUID;
  v_student_id UUID;
  v_product_id UUID;
  v_price_id UUID;
  v_subscription_id UUID;
  v_class_id UUID;
  v_class_occurrence_id UUID;
  v_invoice_id UUID;
  v_check_in_id UUID;
BEGIN
  -- 1. Buscar IDs necessários
  SELECT company_id INTO v_company_id FROM profiles WHERE email = 'lazaro@gonjiu.com' LIMIT 1;
  SELECT id INTO v_admin_id FROM profiles WHERE email = 'lazaro@gonjiu.com' LIMIT 1;
  SELECT id INTO v_student_id FROM profiles WHERE email = 'lazaro+aluno@gonjiu.com' LIMIT 1;

  IF v_company_id IS NULL OR v_admin_id IS NULL OR v_student_id IS NULL THEN
    RAISE EXCEPTION 'Perfis não encontrados. Verifique se os emails estão corretos.';
  END IF;

  RAISE NOTICE 'Company ID: %', v_company_id;
  RAISE NOTICE 'Admin ID: %', v_admin_id;
  RAISE NOTICE 'Student ID: %', v_student_id;

  -- 2. Criar Produto e Preço (se não existir)
  INSERT INTO products (id, company_id, name, description, active)
  VALUES (
    COALESCE((SELECT id FROM products WHERE company_id = v_company_id LIMIT 1), gen_random_uuid()),
    v_company_id,
    'Plano Mensal',
    'Plano mensal de Jiu-Jitsu',
    true
  )
  ON CONFLICT (id) DO NOTHING
  RETURNING id INTO v_product_id;

  IF v_product_id IS NULL THEN
    SELECT id INTO v_product_id FROM products WHERE company_id = v_company_id LIMIT 1;
  END IF;

  INSERT INTO prices (id, product_id, amount, currency, interval_type, active)
  VALUES (
    COALESCE((SELECT id FROM prices WHERE product_id = v_product_id LIMIT 1), gen_random_uuid()),
    v_product_id,
    15000, -- R$ 150,00 em centavos
    'BRL',
    'month',
    true
  )
  ON CONFLICT (id) DO NOTHING
  RETURNING id INTO v_price_id;

  IF v_price_id IS NULL THEN
    SELECT id INTO v_price_id FROM prices WHERE product_id = v_product_id LIMIT 1;
  END IF;

  RAISE NOTICE 'Product ID: %', v_product_id;
  RAISE NOTICE 'Price ID: %', v_price_id;

  -- 3. Criar Assinatura Ativa (se não existir)
  INSERT INTO subscriptions (
    id,
    profile_id,
    price_id,
    status,
    current_period_start,
    current_period_end
  )
  VALUES (
    COALESCE((SELECT id FROM subscriptions WHERE profile_id = v_student_id AND status = 'active' LIMIT 1), gen_random_uuid()),
    v_student_id,
    v_price_id,
    'active',
    CURRENT_DATE - INTERVAL '15 days',
    CURRENT_DATE + INTERVAL '15 days'
  )
  ON CONFLICT (id) DO UPDATE SET
    status = 'active',
    current_period_end = CURRENT_DATE + INTERVAL '15 days'
  RETURNING id INTO v_subscription_id;

  IF v_subscription_id IS NULL THEN
    SELECT id INTO v_subscription_id FROM subscriptions WHERE profile_id = v_student_id AND status = 'active' LIMIT 1;
  END IF;

  RAISE NOTICE 'Subscription ID: %', v_subscription_id;

  -- 4. Criar Faturas
  -- Fatura paga (último mês)
  INSERT INTO invoices (
    id,
    subscription_id,
    status,
    amount,
    currency,
    due_date,
    paid_at,
    payment_method,
    pix_key
  )
  VALUES (
    gen_random_uuid(),
    v_subscription_id,
    'paid',
    15000,
    'BRL',
    CURRENT_DATE - INTERVAL '20 days',
    CURRENT_DATE - INTERVAL '18 days',
    'pix',
    NULL
  )
  ON CONFLICT DO NOTHING;

  -- Fatura pendente (mês atual)
  INSERT INTO invoices (
    id,
    subscription_id,
    status,
    amount,
    currency,
    due_date,
    paid_at,
    payment_method,
    pix_key
  )
  VALUES (
    gen_random_uuid(),
    v_subscription_id,
    'open',
    15000,
    'BRL',
    CURRENT_DATE + INTERVAL '5 days',
    NULL,
    NULL,
    NULL
  )
  ON CONFLICT DO NOTHING;

  -- Fatura vencida (se houver)
  INSERT INTO invoices (
    id,
    subscription_id,
    status,
    amount,
    currency,
    due_date,
    paid_at,
    payment_method,
    pix_key
  )
  VALUES (
    gen_random_uuid(),
    v_subscription_id,
    'overdue',
    15000,
    'BRL',
    CURRENT_DATE - INTERVAL '10 days',
    NULL,
    NULL,
    NULL
  )
  ON CONFLICT DO NOTHING;

  RAISE NOTICE 'Faturas criadas';

  -- 5. Criar Classe (se não existir)
  INSERT INTO classes (
    id,
    company_id,
    name,
    description,
    day_of_week,
    start_time,
    end_time,
    active
  )
  VALUES (
    COALESCE((SELECT id FROM classes WHERE company_id = v_company_id AND name = 'Jiu-Jitsu Adulto' LIMIT 1), gen_random_uuid()),
    v_company_id,
    'Jiu-Jitsu Adulto',
    'Aula de Jiu-Jitsu para adultos com foco em técnicas fundamentais e avançadas',
    1, -- Segunda-feira (0 = domingo, 1 = segunda)
    '19:00:00',
    '20:30:00',
    true
  )
  ON CONFLICT (id) DO NOTHING
  RETURNING id INTO v_class_id;

  IF v_class_id IS NULL THEN
    SELECT id INTO v_class_id FROM classes WHERE company_id = v_company_id AND name = 'Jiu-Jitsu Adulto' LIMIT 1;
  END IF;

  RAISE NOTICE 'Class ID: %', v_class_id;

  -- 6. Criar Class Occurrences (aulas)
  -- Aulas passadas (últimas 4 semanas)
  FOR i IN 1..12 LOOP
    INSERT INTO class_occurrences (
      id,
      class_id,
      occurrence_date,
      start_time,
      end_time
    )
    VALUES (
      gen_random_uuid(),
      v_class_id,
      CURRENT_DATE - (i * INTERVAL '3 days'), -- A cada 3 dias aproximadamente
      '19:00:00',
      '20:30:00'
    )
    ON CONFLICT (class_id, occurrence_date) DO NOTHING;
  END LOOP;

  -- Aulas futuras (próximas 4 semanas)
  FOR i IN 1..12 LOOP
    INSERT INTO class_occurrences (
      id,
      class_id,
      occurrence_date,
      start_time,
      end_time
    )
    VALUES (
      gen_random_uuid(),
      v_class_id,
      CURRENT_DATE + (i * INTERVAL '3 days'), -- A cada 3 dias aproximadamente
      '19:00:00',
      '20:30:00'
    )
    ON CONFLICT (class_id, occurrence_date) DO NOTHING;
  END LOOP;

  RAISE NOTICE 'Class occurrences criadas';

  -- 7. Criar Check-ins (histórico)
  -- Check-ins nas últimas 8 aulas passadas (algumas com check-in, outras sem)
  FOR i IN 1..8 LOOP
    -- Apenas algumas aulas terão check-in (70% de chance)
    IF random() > 0.3 THEN
      INSERT INTO check_ins (
        id,
        profile_id,
        class_occurrence_id,
        checked_in_at
      )
      SELECT
        gen_random_uuid(),
        v_student_id,
        co.id,
        co.occurrence_date + INTERVAL '19 hours' + (random() * INTERVAL '30 minutes') -- Entre 19:00 e 19:30
      FROM class_occurrences co
      WHERE co.class_id = v_class_id
        AND co.occurrence_date < CURRENT_DATE
        AND NOT EXISTS (
          SELECT 1 FROM check_ins ci 
          WHERE ci.profile_id = v_student_id 
          AND ci.class_occurrence_id = co.id
        )
      ORDER BY co.occurrence_date DESC
      LIMIT 1
      ON CONFLICT (profile_id, class_occurrence_id) DO NOTHING;
    END IF;
  END LOOP;

  RAISE NOTICE 'Check-ins criados';

  -- 8. Atualizar chave PIX da empresa (se não tiver)
  UPDATE companies
  SET pix_key = COALESCE(pix_key, '11999998888')
  WHERE id = v_company_id
    AND pix_key IS NULL;

  RAISE NOTICE 'Chave PIX atualizada';

  RAISE NOTICE '========================================';
  RAISE NOTICE 'Dados de teste populados com sucesso!';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Aluno: %', v_student_id;
  RAISE NOTICE 'Assinatura: %', v_subscription_id;
  RAISE NOTICE 'Classe: %', v_class_id;
  RAISE NOTICE '========================================';

END $$;

-- ============================================
-- Verificar dados criados
-- ============================================

-- Verificar assinatura
SELECT 
  s.id,
  s.status,
  s.current_period_start,
  s.current_period_end,
  p.name as product_name,
  pr.amount as price_amount
FROM subscriptions s
JOIN prices pr ON pr.id = s.price_id
JOIN products p ON p.id = pr.product_id
WHERE s.profile_id = (SELECT id FROM profiles WHERE email = 'lazaro+aluno@gonjiu.com' LIMIT 1);

-- Verificar faturas
SELECT 
  i.id,
  i.status,
  i.amount,
  i.due_date,
  i.paid_at
FROM invoices i
JOIN subscriptions s ON s.id = i.subscription_id
WHERE s.profile_id = (SELECT id FROM profiles WHERE email = 'lazaro+aluno@gonjiu.com' LIMIT 1)
ORDER BY i.due_date DESC;

-- Verificar aulas
SELECT 
  co.id,
  co.occurrence_date,
  co.start_time,
  co.end_time,
  c.name as class_name
FROM class_occurrences co
JOIN classes c ON c.id = co.class_id
WHERE c.company_id = (SELECT company_id FROM profiles WHERE email = 'lazaro@gonjiu.com' LIMIT 1)
ORDER BY co.occurrence_date DESC
LIMIT 20;

-- Verificar check-ins
SELECT 
  ci.id,
  ci.checked_in_at,
  co.occurrence_date,
  c.name as class_name
FROM check_ins ci
JOIN class_occurrences co ON co.id = ci.class_occurrence_id
JOIN classes c ON c.id = co.class_id
WHERE ci.profile_id = (SELECT id FROM profiles WHERE email = 'lazaro+aluno@gonjiu.com' LIMIT 1)
ORDER BY ci.checked_in_at DESC;

