# Como Popular Dados para Tela de Progresso

Este guia mostra como popular os dados necessários para visualizar:
- **Header com graduação atual**
- **Timeline de graduações**
- **Padrão de presença (attendance pattern)**
- **Conquistas (graduações)**

---

## 1. Criar Níveis de Graduação (Graduation Levels)

Primeiro, você precisa criar os níveis de graduação para sua empresa. Cada empresa precisa ter seus próprios níveis.

```sql
-- Substitua COMPANY_ID pelo ID da sua empresa
-- Você pode encontrar o company_id na tabela profiles do admin

-- Exemplo: Sistema de faixas Jiu-Jitsu
INSERT INTO graduation_levels (company_id, name, belt_color, order_index)
VALUES
  -- Substitua 'SEU_COMPANY_ID_AQUI' pelo ID real
  ('SEU_COMPANY_ID_AQUI', 'Faixa Branca', 'white', 1),
  ('SEU_COMPANY_ID_AQUI', 'Faixa Azul', 'blue', 2),
  ('SEU_COMPANY_ID_AQUI', 'Faixa Roxa', 'purple', 3),
  ('SEU_COMPANY_ID_AQUI', 'Faixa Marrom', 'brown', 4),
  ('SEU_COMPANY_ID_AQUI', 'Faixa Preta', 'black', 5);

-- Ou para outro sistema (ex: Karatê)
-- INSERT INTO graduation_levels (company_id, name, belt_color, order_index)
-- VALUES
--   ('SEU_COMPANY_ID_AQUI', 'Faixa Branca', 'white', 1),
--   ('SEU_COMPANY_ID_AQUI', 'Faixa Amarela', 'yellow', 2),
--   ('SEU_COMPANY_ID_AQUI', 'Faixa Laranja', 'orange', 3),
--   ('SEU_COMPANY_ID_AQUI', 'Faixa Verde', 'green', 4),
--   ('SEU_COMPANY_ID_AQUI', 'Faixa Azul', 'blue', 5),
--   ('SEU_COMPANY_ID_AQUI', 'Faixa Roxa', 'purple', 6),
--   ('SEU_COMPANY_ID_AQUI', 'Faixa Marrom', 'brown', 7),
--   ('SEU_COMPANY_ID_AQUI', 'Faixa Preta', 'black', 8);
```

**Cores disponíveis:**
- `white`, `yellow`, `orange`, `green`, `blue`, `purple`, `brown`, `black`

**Para encontrar seu company_id:**
```sql
-- Pegue o company_id do perfil do admin
SELECT id, company_id, full_name, email 
FROM profiles 
WHERE role = 'admin';
```

---

## 2. Registrar Graduação para um Aluno

Depois de criar os níveis, você pode registrar graduações para os alunos.

```sql
-- Substitua:
-- - STUDENT_ID: ID do aluno
-- - GRADUATION_LEVEL_ID: ID do nível de graduação criado acima
-- - AWARDED_BY_ID: ID do admin/professor que está concedendo (opcional)

INSERT INTO profile_graduation_history (
  profile_id,
  graduation_level_id,
  awarded_at,
  awarded_by,
  notes
)
VALUES (
  'STUDENT_ID_AQUI',                    -- ID do aluno
  'GRADUATION_LEVEL_ID_AQUI',           -- ID da graduação (ex: Faixa Azul)
  NOW() - INTERVAL '6 months',          -- Data da graduação (6 meses atrás)
  'AWARDED_BY_ID_AQUI',                 -- ID do admin/professor (opcional)
  'Graduação concedida após avaliação'  -- Notas (opcional)
);

-- Exemplo prático: Graduar aluno na Faixa Azul há 3 meses
-- Primeiro, encontre os IDs:
-- SELECT id, name FROM graduation_levels WHERE company_id = 'SEU_COMPANY_ID';
-- SELECT id, full_name FROM profiles WHERE role = 'student' AND company_id = 'SEU_COMPANY_ID';

-- Depois insira:
-- INSERT INTO profile_graduation_history (profile_id, graduation_level_id, awarded_at, awarded_by)
-- VALUES (
--   'ID_DO_ALUNO',
--   'ID_DA_FAIXA_AZUL',
--   NOW() - INTERVAL '3 months',
--   'ID_DO_ADMIN'
-- );
```

**Para criar histórico de graduações (progressão):**
```sql
-- Exemplo: Aluno que começou na Faixa Branca há 1 ano,
-- foi para Azul há 6 meses, e agora está na Roxa

-- 1. Faixa Branca (1 ano atrás)
INSERT INTO profile_graduation_history (profile_id, graduation_level_id, awarded_at)
VALUES (
  'STUDENT_ID',
  (SELECT id FROM graduation_levels WHERE name = 'Faixa Branca' AND company_id = 'COMPANY_ID'),
  NOW() - INTERVAL '1 year'
);

-- 2. Faixa Azul (6 meses atrás)
INSERT INTO profile_graduation_history (profile_id, graduation_level_id, awarded_at)
VALUES (
  'STUDENT_ID',
  (SELECT id FROM graduation_levels WHERE name = 'Faixa Azul' AND company_id = 'COMPANY_ID'),
  NOW() - INTERVAL '6 months'
);

-- 3. Faixa Roxa (atual - 1 mês atrás)
INSERT INTO profile_graduation_history (profile_id, graduation_level_id, awarded_at)
VALUES (
  'STUDENT_ID',
  (SELECT id FROM graduation_levels WHERE name = 'Faixa Roxa' AND company_id = 'COMPANY_ID'),
  NOW() - INTERVAL '1 month'
);
```

---

## 3. Criar Check-ins para Padrão de Presença

Para mostrar o padrão de presença na timeline, você precisa de:
1. **Classes** (aulas)
2. **Class Occurrences** (ocorrências das aulas em datas específicas)
3. **Check-ins** (presenças dos alunos)

### 3.1. Criar uma Aula (Class)

```sql
-- Criar uma aula recorrente
INSERT INTO classes (
  company_id,
  name,
  description,
  day_of_week,  -- 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
  start_time,
  end_time,
  active
)
VALUES (
  'SEU_COMPANY_ID',
  'Turma de Iniciantes',
  'Aula para alunos iniciantes',
  1,              -- Segunda-feira
  '19:00:00',     -- 19:00
  '20:30:00',     -- 20:30
  true
);
```

### 3.2. Criar Ocorrências da Aula (Class Occurrences)

```sql
-- Criar ocorrências para as últimas semanas
-- Exemplo: Criar ocorrências de segunda-feira para os últimos 2 meses

-- Função auxiliar para criar ocorrências
DO $$
DECLARE
  class_id_var UUID;
  occurrence_date DATE;
  i INTEGER;
BEGIN
  -- Pegue o ID da aula criada acima
  SELECT id INTO class_id_var 
  FROM classes 
  WHERE company_id = 'SEU_COMPANY_ID' 
  AND name = 'Turma de Iniciantes'
  LIMIT 1;

  -- Cria ocorrências para as últimas 8 semanas (todas as segundas)
  FOR i IN 0..7 LOOP
    occurrence_date := DATE_TRUNC('week', CURRENT_DATE) - (i * INTERVAL '1 week') + INTERVAL '1 day';
    
    INSERT INTO class_occurrences (
      class_id,
      occurrence_date,
      start_time,
      end_time
    )
    VALUES (
      class_id_var,
      occurrence_date,
      '19:00:00',
      '20:30:00'
    )
    ON CONFLICT (class_id, occurrence_date) DO NOTHING;
  END LOOP;
END $$;
```

### 3.3. Criar Check-ins (Presenças)

```sql
-- Criar check-ins para um aluno nas últimas semanas
-- Isso cria um padrão de presença visível na timeline

DO $$
DECLARE
  student_id_var UUID;
  class_occurrence_ids UUID[];
  occurrence_id UUID;
BEGIN
  -- Pegue o ID do aluno
  SELECT id INTO student_id_var
  FROM profiles
  WHERE role = 'student'
  AND company_id = 'SEU_COMPANY_ID'
  LIMIT 1;

  -- Pegue os IDs das ocorrências das últimas semanas
  SELECT ARRAY_AGG(id) INTO class_occurrence_ids
  FROM class_occurrences
  WHERE occurrence_date >= CURRENT_DATE - INTERVAL '2 months'
  ORDER BY occurrence_date DESC
  LIMIT 10;  -- Últimas 10 aulas

  -- Cria check-ins (simulando presença em 70% das aulas)
  FOREACH occurrence_id IN ARRAY class_occurrence_ids
  LOOP
    -- Simula presença aleatória (70% de chance)
    IF RANDOM() < 0.7 THEN
      INSERT INTO check_ins (
        profile_id,
        class_occurrence_id,
        checked_in_at,
        created_at
      )
      VALUES (
        student_id_var,
        occurrence_id,
        -- Data da ocorrência + horário de início
        (SELECT occurrence_date + start_time 
         FROM class_occurrences 
         WHERE id = occurrence_id),
        NOW()
      )
      ON CONFLICT (profile_id, class_occurrence_id) DO NOTHING;
    END IF;
  END LOOP;
END $$;
```

**Versão mais simples (check-ins específicos):**
```sql
-- Criar check-ins manualmente para datas específicas
-- Substitua CLASS_OCCURRENCE_ID pelo ID real da ocorrência

INSERT INTO check_ins (profile_id, class_occurrence_id, checked_in_at)
VALUES (
  'STUDENT_ID',
  'CLASS_OCCURRENCE_ID',
  '2024-01-15 19:00:00'::TIMESTAMPTZ
);

-- Para criar vários check-ins de uma vez:
INSERT INTO check_ins (profile_id, class_occurrence_id, checked_in_at)
SELECT 
  'STUDENT_ID',
  id,
  occurrence_date + start_time
FROM class_occurrences
WHERE occurrence_date >= CURRENT_DATE - INTERVAL '1 month'
AND occurrence_date < CURRENT_DATE
ORDER BY occurrence_date DESC
LIMIT 5;  -- Últimas 5 aulas
```

---

## 4. Script Completo de Exemplo

Aqui está um script completo que você pode adaptar:

```sql
-- ============================================
-- SCRIPT COMPLETO PARA POPULAR DADOS DE PROGRESSO
-- ============================================

-- PASSO 1: Encontrar IDs necessários
DO $$
DECLARE
  company_id_var UUID;
  admin_id_var UUID;
  student_id_var UUID;
  class_id_var UUID;
  white_belt_id UUID;
  blue_belt_id UUID;
  purple_belt_id UUID;
BEGIN
  -- Pegar company_id do admin
  SELECT company_id, id INTO company_id_var, admin_id_var
  FROM profiles
  WHERE role = 'admin'
  LIMIT 1;

  -- Pegar student_id
  SELECT id INTO student_id_var
  FROM profiles
  WHERE role = 'student'
  AND company_id = company_id_var
  LIMIT 1;

  -- PASSO 2: Criar níveis de graduação (se não existirem)
  INSERT INTO graduation_levels (company_id, name, belt_color, order_index)
  VALUES
    (company_id_var, 'Faixa Branca', 'white', 1),
    (company_id_var, 'Faixa Azul', 'blue', 2),
    (company_id_var, 'Faixa Roxa', 'purple', 3)
  ON CONFLICT (company_id, order_index) DO NOTHING
  RETURNING id INTO white_belt_id;

  -- Pegar IDs das graduações
  SELECT id INTO white_belt_id FROM graduation_levels 
  WHERE company_id = company_id_var AND name = 'Faixa Branca';
  
  SELECT id INTO blue_belt_id FROM graduation_levels 
  WHERE company_id = company_id_var AND name = 'Faixa Azul';
  
  SELECT id INTO purple_belt_id FROM graduation_levels 
  WHERE company_id = company_id_var AND name = 'Faixa Roxa';

  -- PASSO 3: Registrar graduações (histórico)
  -- Faixa Branca (1 ano atrás)
  INSERT INTO profile_graduation_history (
    profile_id, graduation_level_id, awarded_at, awarded_by
  )
  VALUES (
    student_id_var, white_belt_id, NOW() - INTERVAL '1 year', admin_id_var
  )
  ON CONFLICT DO NOTHING;

  -- Faixa Azul (6 meses atrás)
  INSERT INTO profile_graduation_history (
    profile_id, graduation_level_id, awarded_at, awarded_by
  )
  VALUES (
    student_id_var, blue_belt_id, NOW() - INTERVAL '6 months', admin_id_var
  )
  ON CONFLICT DO NOTHING;

  -- Faixa Roxa (atual - 1 mês atrás)
  INSERT INTO profile_graduation_history (
    profile_id, graduation_level_id, awarded_at, awarded_by
  )
  VALUES (
    student_id_var, purple_belt_id, NOW() - INTERVAL '1 month', admin_id_var
  )
  ON CONFLICT DO NOTHING;

  -- PASSO 4: Criar aula (se não existir)
  INSERT INTO classes (
    company_id, name, day_of_week, start_time, end_time, active
  )
  VALUES (
    company_id_var, 'Turma Principal', 1, '19:00:00', '20:30:00', true
  )
  ON CONFLICT DO NOTHING
  RETURNING id INTO class_id_var;

  SELECT id INTO class_id_var FROM classes 
  WHERE company_id = company_id_var AND name = 'Turma Principal'
  LIMIT 1;

  -- PASSO 5: Criar ocorrências das últimas 8 semanas
  FOR i IN 0..7 LOOP
    INSERT INTO class_occurrences (
      class_id,
      occurrence_date,
      start_time,
      end_time
    )
    VALUES (
      class_id_var,
      DATE_TRUNC('week', CURRENT_DATE) - (i * INTERVAL '1 week') + INTERVAL '1 day',
      '19:00:00',
      '20:30:00'
    )
    ON CONFLICT (class_id, occurrence_date) DO NOTHING;
  END LOOP;

  -- PASSO 6: Criar check-ins (presenças em ~70% das aulas)
  INSERT INTO check_ins (profile_id, class_occurrence_id, checked_in_at)
  SELECT 
    student_id_var,
    co.id,
    co.occurrence_date + co.start_time
  FROM class_occurrences co
  WHERE co.class_id = class_id_var
  AND co.occurrence_date >= CURRENT_DATE - INTERVAL '2 months'
  AND RANDOM() < 0.7  -- 70% de chance de ter check-in
  ON CONFLICT (profile_id, class_occurrence_id) DO NOTHING;

  RAISE NOTICE 'Dados populados com sucesso!';
  RAISE NOTICE 'Company ID: %', company_id_var;
  RAISE NOTICE 'Student ID: %', student_id_var;
END $$;
```

---

## 5. Verificar Dados Populados

```sql
-- Ver graduações criadas
SELECT id, name, belt_color, order_index
FROM graduation_levels
WHERE company_id = 'SEU_COMPANY_ID'
ORDER BY order_index;

-- Ver graduações do aluno
SELECT 
  pgh.awarded_at,
  gl.name as graduation_name,
  gl.belt_color
FROM profile_graduation_history pgh
JOIN graduation_levels gl ON gl.id = pgh.graduation_level_id
WHERE pgh.profile_id = 'STUDENT_ID'
ORDER BY pgh.awarded_at DESC;

-- Ver check-ins do aluno
SELECT 
  ci.checked_in_at,
  co.occurrence_date,
  c.name as class_name
FROM check_ins ci
JOIN class_occurrences co ON co.id = ci.class_occurrence_id
JOIN classes c ON c.id = co.class_id
WHERE ci.profile_id = 'STUDENT_ID'
ORDER BY ci.checked_in_at DESC
LIMIT 20;

-- Ver timeline completa (graduações + check-ins)
SELECT 
  'graduation' as type,
  pgh.awarded_at as date,
  gl.name as description
FROM profile_graduation_history pgh
JOIN graduation_levels gl ON gl.id = pgh.graduation_level_id
WHERE pgh.profile_id = 'STUDENT_ID'

UNION ALL

SELECT 
  'checkin' as type,
  ci.checked_in_at as date,
  c.name as description
FROM check_ins ci
JOIN class_occurrences co ON co.id = ci.class_occurrence_id
JOIN classes c ON c.id = co.class_id
WHERE ci.profile_id = 'STUDENT_ID'

ORDER BY date DESC;
```

---

## Resumo

Para ver a tela de progresso completa, você precisa:

1. ✅ **Graduation Levels** - Níveis de graduação da empresa
2. ✅ **Profile Graduation History** - Histórico de graduações do aluno
3. ✅ **Classes** - Aulas da empresa
4. ✅ **Class Occurrences** - Ocorrências das aulas (datas específicas)
5. ✅ **Check-ins** - Presenças do aluno nas aulas

Execute o script completo acima adaptando os IDs e você terá dados suficientes para visualizar:
- Header com graduação atual
- Timeline com graduações e check-ins
- Padrão de presença ao longo do tempo

