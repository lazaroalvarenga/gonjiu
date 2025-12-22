# 🥋 Sistema de Graduação - IBJJF e Outras Modalidades
**Data:** Janeiro 2025  
**Objetivo:** Estrutura flexível que suporta IBJJF completo e outras modalidades futuras

---

## 📊 Análise do Sistema IBJJF Completo

### **Estrutura IBJJF - Sistema Infantil (até 15 anos):**

#### **Faixas Infantis (3 níveis por faixa):**
Cada faixa infantil tem 3 níveis: linha branca, sólida, linha preta

1. **Branca** - Qualquer idade
   - Branca (sólida)
   
2. **Cinza** - 4 a 6 anos
   - Cinza/Branca (linha branca no centro)
   - Cinza (sólida)
   - Cinza/Preta (linha preta no centro)

3. **Amarela** - 7 a 15 anos
   - Amarela/Branca (linha branca no centro)
   - Amarela (sólida)
   - Amarela/Preta (linha preta no centro)

4. **Laranja** - 10 a 15 anos
   - Laranja/Branca (linha branca no centro)
   - Laranja (sólida)
   - Laranja/Preta (linha preta no centro)

5. **Verde** - 13 a 15 anos
   - Verde/Branca (linha branca no centro)
   - Verde (sólida)
   - Verde/Preta (linha preta no centro)

**Total Faixas Infantis:** ~13 níveis (Branca + 4 faixas × 3 níveis)

---

### **Estrutura IBJJF - Sistema Adulto (16+ anos):**

#### **Faixas Adultas:**
1. **Branca** (White) - 4 graus
2. **Azul** (Blue) - 4 graus (idade mínima: 16 anos)
3. **Roxa** (Purple) - 4 graus (idade mínima: 16 anos)
4. **Marrom** (Brown) - 4 graus (idade mínima: 18 anos)
5. **Preta** (Black) - 7 graus/faixas (idade mínima: 19 anos)

**Total Faixas Adultas:** ~23 níveis (5 faixas × 4-7 graus)

#### **Idades Mínimas (Adulto):**
- **Branca:** Qualquer idade (geralmente 16+)
- **Azul:** 16 anos
- **Roxa:** 16 anos
- **Marrom:** 18 anos
- **Preta:** 19 anos

#### **Tempos Mínimos de Permanência (Adulto):**
- **Azul → Roxa:** 2 anos (24 meses)
- **Roxa → Marrom:** 1,5 anos (18 meses)
- **Marrom → Preta:** 1 ano (12 meses)

#### **Transição Infantil → Adulto:**
- Alunos com **15 anos ou menos** usam sistema infantil
- Aos **16 anos**, alunos migram para sistema adulto
- Aluno que está em **Verde/Preta** (último nível infantil) migra para **Azul** (primeira faixa adulta)

---

### **Resumo Sistema IBJJF Completo:**

- **Sistema Infantil:** 13 níveis (Branca + Cinza/Amarela/Laranja/Verde, cada com 3 níveis)
- **Sistema Adulto:** 23 níveis (Branca/Azul/Roxa/Marrom/Preta com graus)
- **Total:** ~36 níveis de graduação no sistema IBJJF completo

---

## 🎯 Proposta de Schema

### **Estratégia: Sistema de Modalidades + Níveis Hierárquicos**

#### **Opção 1: Schema Expandido (Recomendado)**

Adicionar campos ao schema existente para suportar:
- Modalidade (sport_type)
- Graus dentro de cada faixa
- Regras de idade e tempo

```sql
-- Adicionar campo de modalidade (para suportar BJJ, Muay Thai, etc.)
ALTER TABLE graduation_levels ADD COLUMN sport_type TEXT DEFAULT 'bjj';
-- Valores: 'bjj', 'muay_thai', 'boxe', 'judô', etc.

-- Adicionar campo de grau dentro da faixa
ALTER TABLE graduation_levels ADD COLUMN degree INTEGER DEFAULT 0;
-- 0 = sem grau, 1-4 = graus dentro da faixa

-- Adicionar idade mínima
ALTER TABLE graduation_levels ADD COLUMN min_age INTEGER;
-- NULL = qualquer idade, número = idade mínima

-- Adicionar tempo mínimo de permanência (em meses)
ALTER TABLE graduation_levels ADD COLUMN min_time_months INTEGER;
-- NULL = sem tempo mínimo, número = meses mínimos

-- Adicionar nível hierárquico completo (para ordenação)
ALTER TABLE graduation_levels ADD COLUMN hierarchy_level INTEGER;
-- Número único que representa ordem completa (ex: Branca 1 = 1, Branca 2 = 2, Azul 1 = 5, etc.)

-- Adicionar faixa pai (para agrupar graus)
ALTER TABLE graduation_levels ADD COLUMN parent_belt_id UUID REFERENCES graduation_levels(id);
-- NULL = é uma faixa base, UUID = grau desta faixa
```

**Exemplo de dados IBJJF:**

```sql
-- Faixas base (sem grau)
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, degree, min_age, hierarchy_level) VALUES
  ('company-id', 'Branca', 'white', 1, 'bjj', 0, NULL, 1),
  ('company-id', 'Azul', 'blue', 2, 'bjj', 0, 16, 5),
  ('company-id', 'Roxa', 'purple', 3, 'bjj', 0, 16, 9),
  ('company-id', 'Marrom', 'brown', 4, 'bjj', 0, 18, 13),
  ('company-id', 'Preta', 'black', 5, 'bjj', 0, 19, 17);

-- Graus dentro de cada faixa (exemplo: Branca)
-- parent_belt_id aponta para a faixa base
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, degree, min_age, hierarchy_level, parent_belt_id) VALUES
  ('company-id', 'Branca 1º grau', 'white', 1, 'bjj', 1, NULL, 2, 'id-branca-base'),
  ('company-id', 'Branca 2º grau', 'white', 1, 'bjj', 2, NULL, 3, 'id-branca-base'),
  ('company-id', 'Branca 3º grau', 'white', 1, 'bjj', 3, NULL, 4, 'id-branca-base'),
  ('company-id', 'Branca 4º grau', 'white', 1, 'bjj', 4, NULL, 5, 'id-branca-base');
```

**Problemas desta abordagem:**
- ❌ Pode ficar complexo com muitas faixas/graus
- ❌ Relacionamento recursivo (parent_belt_id) pode complicar queries
- ❌ Muitas linhas para IBJJF completo (5 faixas × 4 graus = 20+ linhas)

---

#### **Opção 2: Schema Simplificado com JSONB (Recomendado para MVP)**

Manter estrutura simples mas adicionar campos para suportar regras:

```sql
-- Adicionar modalidade
ALTER TABLE graduation_levels ADD COLUMN sport_type TEXT DEFAULT 'bjj';

-- Adicionar grau (0 = sem grau/f faixa base, 1-4 = graus)
ALTER TABLE graduation_levels ADD COLUMN degree INTEGER DEFAULT 0;

-- Adicionar idade mínima
ALTER TABLE graduation_levels ADD COLUMN min_age INTEGER;

-- Adicionar tempo mínimo de permanência (meses)
ALTER TABLE graduation_levels ADD COLUMN min_time_months INTEGER;

-- Adicionar metadata flexível (JSONB) para regras específicas
ALTER TABLE graduation_levels ADD COLUMN metadata JSONB DEFAULT '{}';
-- Exemplo: {"time_to_next_level_months": 6, "requires_competition": false}

-- Manter order_index como hierarquia completa
-- Exemplo: Branca = 1, Branca 1º = 2, Branca 2º = 3, ..., Azul = 5, Azul 1º = 6, etc.
```

**Estrutura de dados IBJJF Completo:**

```sql
-- SISTEMA INFANTIL (age_category = 'child')
-- order_index 1-13

-- Branca Infantil (qualquer idade, até 15 anos)
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, max_age) VALUES
  ('company-id', 'Branca', 'white', 1, 'bjj', 'child', 1, NULL, 15);

-- Cinza (4-6 anos) - 3 níveis
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, max_age) VALUES
  ('company-id', 'Cinza/Branca', 'gray', 2, 'bjj', 'child', 0, 4, 6),   -- linha branca
  ('company-id', 'Cinza', 'gray', 3, 'bjj', 'child', 1, 4, 6),         -- sólida
  ('company-id', 'Cinza/Preta', 'gray', 4, 'bjj', 'child', 2, 4, 6);   -- linha preta

-- Amarela (7-15 anos) - 3 níveis
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, max_age) VALUES
  ('company-id', 'Amarela/Branca', 'yellow', 5, 'bjj', 'child', 0, 7, 15),
  ('company-id', 'Amarela', 'yellow', 6, 'bjj', 'child', 1, 7, 15),
  ('company-id', 'Amarela/Preta', 'yellow', 7, 'bjj', 'child', 2, 7, 15);

-- Laranja (10-15 anos) - 3 níveis
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, max_age) VALUES
  ('company-id', 'Laranja/Branca', 'orange', 8, 'bjj', 'child', 0, 10, 15),
  ('company-id', 'Laranja', 'orange', 9, 'bjj', 'child', 1, 10, 15),
  ('company-id', 'Laranja/Preta', 'orange', 10, 'bjj', 'child', 2, 10, 15);

-- Verde (13-15 anos) - 3 níveis (última faixa infantil, migra para Azul aos 16)
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, max_age, metadata) VALUES
  ('company-id', 'Verde/Branca', 'green', 11, 'bjj', 'child', 0, 13, 15, '{"transition_to": "blue", "transition_age": 16}'),
  ('company-id', 'Verde', 'green', 12, 'bjj', 'child', 1, 13, 15, '{"transition_to": "blue", "transition_age": 16}'),
  ('company-id', 'Verde/Preta', 'green', 13, 'bjj', 'child', 2, 13, 15, '{"transition_to": "blue", "transition_age": 16}');

-- SISTEMA ADULTO (age_category = 'adult')
-- order_index 14-36

-- Branca Adulta (order_index 14-18)
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, min_time_months) VALUES
  ('company-id', 'Branca', 'white', 14, 'bjj', 'adult', 0, NULL, NULL),
  ('company-id', 'Branca 1º grau', 'white', 15, 'bjj', 'adult', 1, NULL, NULL),
  ('company-id', 'Branca 2º grau', 'white', 16, 'bjj', 'adult', 2, NULL, NULL),
  ('company-id', 'Branca 3º grau', 'white', 17, 'bjj', 'adult', 3, NULL, NULL),
  ('company-id', 'Branca 4º grau', 'white', 18, 'bjj', 'adult', 4, NULL, NULL);

-- Azul (order_index 19-23, idade mínima 16)
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, min_time_months) VALUES
  ('company-id', 'Azul', 'blue', 19, 'bjj', 'adult', 0, 16, NULL),
  ('company-id', 'Azul 1º grau', 'blue', 20, 'bjj', 'adult', 1, 16, NULL),
  ('company-id', 'Azul 2º grau', 'blue', 21, 'bjj', 'adult', 2, 16, NULL),
  ('company-id', 'Azul 3º grau', 'blue', 22, 'bjj', 'adult', 3, 16, NULL),
  ('company-id', 'Azul 4º grau', 'blue', 23, 'bjj', 'adult', 4, 16, 24); -- 24 meses para próxima faixa

-- Roxa (order_index 24-28, idade mínima 16, tempo mínimo 18 meses)
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, min_time_months) VALUES
  ('company-id', 'Roxa', 'purple', 24, 'bjj', 'adult', 0, 16, NULL),
  ('company-id', 'Roxa 1º grau', 'purple', 25, 'bjj', 'adult', 1, 16, NULL),
  ('company-id', 'Roxa 2º grau', 'purple', 26, 'bjj', 'adult', 2, 16, NULL),
  ('company-id', 'Roxa 3º grau', 'purple', 27, 'bjj', 'adult', 3, 16, NULL),
  ('company-id', 'Roxa 4º grau', 'purple', 28, 'bjj', 'adult', 4, 16, 18); -- 18 meses para próxima faixa

-- Marrom (order_index 29-33, idade mínima 18, tempo mínimo 12 meses)
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, min_time_months) VALUES
  ('company-id', 'Marrom', 'brown', 29, 'bjj', 'adult', 0, 18, NULL),
  ('company-id', 'Marrom 1º grau', 'brown', 30, 'bjj', 'adult', 1, 18, NULL),
  ('company-id', 'Marrom 2º grau', 'brown', 31, 'bjj', 'adult', 2, 18, NULL),
  ('company-id', 'Marrom 3º grau', 'brown', 32, 'bjj', 'adult', 3, 18, NULL),
  ('company-id', 'Marrom 4º grau', 'brown', 33, 'bjj', 'adult', 4, 18, 12); -- 12 meses para próxima faixa

-- Preta (order_index 34-41, idade mínima 19)
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, age_category, degree, min_age, min_time_months) VALUES
  ('company-id', 'Preta', 'black', 34, 'bjj', 'adult', 0, 19, NULL),
  ('company-id', 'Preta 1º grau', 'black', 35, 'bjj', 'adult', 1, 19, NULL),
  ('company-id', 'Preta 2º grau', 'black', 36, 'bjj', 'adult', 2, 19, NULL),
  ('company-id', 'Preta 3º grau', 'black', 37, 'bjj', 'adult', 3, 19, NULL),
  ('company-id', 'Preta 4º grau', 'black', 38, 'bjj', 'adult', 4, 19, NULL),
  ('company-id', 'Preta 5º grau', 'black', 39, 'bjj', 'adult', 5, 19, NULL),
  ('company-id', 'Preta 6º grau', 'black', 40, 'bjj', 'adult', 6, 19, NULL),
  ('company-id', 'Preta 7º grau', 'black', 41, 'bjj', 'adult', 7, 19, NULL);
```

**Total:** 41 níveis de graduação (13 infantis + 28 adultos)

**Vantagens:**
- ✅ Estrutura simples (apenas campos adicionais)
- ✅ `order_index` permite ordenação correta
- ✅ Fácil de consultar e ordenar
- ✅ Flexível para outras modalidades
- ✅ Suporta regras de idade e tempo

**Desvantagens:**
- ⚠️ Muitas linhas (28 para IBJJF completo)
- ⚠️ Mas isso é necessário para representar o sistema completo

---

#### **Opção 3: Tabela de Modalidades Separada (Mais Complexa, Futuro)**

Criar tabela de modalidades e templates:

```sql
CREATE TABLE sport_types (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL, -- 'bjj', 'muay_thai', etc.
  display_name TEXT NOT NULL,
  graduation_system JSONB NOT NULL -- Template completo
);

CREATE TABLE graduation_templates (
  id UUID PRIMARY KEY,
  sport_type_id UUID REFERENCES sport_types(id),
  name TEXT NOT NULL,
  belt_color TEXT,
  degree INTEGER,
  min_age INTEGER,
  min_time_months INTEGER,
  order_index INTEGER
);
```

**Vantagens:**
- ✅ Muito flexível
- ✅ Templates reutilizáveis
- ✅ Fácil adicionar novas modalidades

**Desvantagens:**
- ❌ Complexidade alta para MVP
- ❌ Over-engineering para necessidade atual

---

## 🎯 Recomendação: Opção 2 (Schema Simplificado)

### **Migration Proposta:**

```sql
-- Migration: Expand graduation_levels for IBJJF and multi-sport support
ALTER TABLE graduation_levels 
  ADD COLUMN IF NOT EXISTS sport_type TEXT DEFAULT 'bjj',
  ADD COLUMN IF NOT EXISTS degree INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS min_age INTEGER,
  ADD COLUMN IF NOT EXISTS min_time_months INTEGER,
  ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

-- Update constraint to allow multiple graduation_levels with same order_index
-- if they have different sport_type (for future multi-sport schools)
-- Actually, we'll keep UNIQUE(company_id, order_index) but ensure order_index
-- represents complete hierarchy (Branca=1-5, Azul=6-10, etc.)

-- Add index for sport_type
CREATE INDEX IF NOT EXISTS idx_graduation_levels_sport_type 
  ON graduation_levels(company_id, sport_type);

-- Add comment
COMMENT ON COLUMN graduation_levels.sport_type IS 'Sport type: bjj, muay_thai, boxe, etc.';
COMMENT ON COLUMN graduation_levels.degree IS 'Degree within belt: 0=base belt, 1-4=degrees, 5-7=black belt degrees';
COMMENT ON COLUMN graduation_levels.min_age IS 'Minimum age required for this graduation level';
COMMENT ON COLUMN graduation_levels.min_time_months IS 'Minimum time in months before advancing to next level';
COMMENT ON COLUMN graduation_levels.metadata IS 'Additional flexible metadata (JSONB)';
```

### **Função para Criar Graduações IBJJF Padrão (Infantil + Adulto):**

```sql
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

CREATE TRIGGER trigger_create_default_ibjjf_graduations
  AFTER INSERT ON companies
  FOR EACH ROW
  EXECUTE FUNCTION on_company_created_create_graduations();
```

---

## 📋 Validações no Frontend/API

### **Ao Promover Aluno:**

```typescript
// Determinar categoria baseada na idade do aluno
const studentAge = calculateAge(student.birth_date);
const ageCategory = studentAge <= 15 ? 'child' : 'adult';

// Filtrar graduações pela categoria de idade
const availableGraduations = graduations.filter(g => g.age_category === ageCategory);

// Validar idade mínima
if (graduationLevel.min_age && studentAge < graduationLevel.min_age) {
  throw new Error(`Idade mínima para ${graduationLevel.name} é ${graduationLevel.min_age} anos`);
}

// Validar idade máxima (para sistema infantil)
if (graduationLevel.max_age && studentAge > graduationLevel.max_age) {
  throw new Error(`${graduationLevel.name} é apenas para até ${graduationLevel.max_age} anos. Aluno deve migrar para sistema adulto.`);
}

// Validar tempo mínimo desde última graduação
if (graduationLevel.min_time_months) {
  const lastGraduation = await getLastGraduation(studentId);
  const monthsSince = calculateMonthsBetween(lastGraduation.date, today);
  
  if (monthsSince < graduationLevel.min_time_months) {
    throw new Error(`Tempo mínimo de ${graduationLevel.min_time_months} meses necessário`);
  }
}

// Verificar transição automática (infantil → adulto)
// Exemplo: Aluno em Verde/Preta completa 16 anos → migrar automaticamente para Azul
if (graduationLevel.metadata?.transition_age && studentAge >= graduationLevel.metadata.transition_age) {
  // Aluno deve migrar para sistema adulto
  const targetBelt = graduationLevel.metadata.transition_to; // ex: "blue"
  // Promover para faixa correspondente no sistema adulto
}
```

---

## 🔮 Futuras Modalidades

### **Exemplo: Muay Thai**

```sql
-- Muay Thai tem sistema diferente (não usa faixas, usa níveis)
INSERT INTO graduation_levels (company_id, name, belt_color, order_index, sport_type, degree, min_age) VALUES
  ('company-id', 'Iniciante', NULL, 1, 'muay_thai', 0, NULL),
  ('company-id', 'Intermediário', NULL, 2, 'muay_thai', 0, NULL),
  ('company-id', 'Avançado', NULL, 3, 'muay_thai', 0, NULL);
```

**Flexibilidade:**
- ✅ `sport_type` permite múltiplas modalidades
- ✅ `belt_color` pode ser NULL (para modalidades sem faixas)
- ✅ `degree` pode ser 0 para todas (se não usar graus)
- ✅ `metadata` JSONB permite regras específicas

---

## 🔄 Transição Infantil → Adulto

### **Regra de Transição:**
- Aluno em **Verde/Preta** (último nível infantil) que completa **16 anos** migra automaticamente para **Azul** (primeira faixa adulta)
- Sistema deve detectar aniversário de 16 anos e promover automaticamente
- Alternativamente, admin pode promover manualmente quando aluno fizer 16 anos

### **Lógica de Implementação:**
```typescript
// Job diário ou função que verifica transições pendentes
async function checkChildToAdultTransitions() {
  // Buscar alunos que:
  // 1. Estão no sistema infantil (age_category = 'child')
  // 2. Têm 16 anos ou mais
  // 3. Estão na última faixa infantil (Verde/Preta)
  
  const studentsToTransition = await getStudentsNeedingTransition();
  
  for (const student of studentsToTransition) {
    // Promover para Azul (primeira faixa adulta)
    await promoteToAdultSystem(student.id, 'blue');
  }
}
```

---

## ✅ Próximos Passos

1. **Criar migration** com campos adicionais (incluindo `age_category` e `max_age`)
2. **Criar função** para gerar graduações IBJJF padrão (infantil + adulto)
3. **Criar trigger** para executar automaticamente ao criar company
4. **Atualizar seed.sql** para usar nova função
5. **Atualizar tipos TypeScript** após migration
6. **Criar validações** na API para idade/tempo mínimo/máximo
7. **Implementar lógica de transição** infantil → adulto
8. **Atualizar onboarding** para mencionar sistema completo IBJJF

---

## 📊 Resumo Final

- **Sistema IBJJF Completo:** 41 níveis (13 infantis + 28 adultos)
- **Campos Adicionais:** `sport_type`, `age_category`, `degree`, `min_age`, `max_age`, `min_time_months`, `metadata`
- **Flexibilidade:** Suporta IBJJF completo e outras modalidades futuras
- **Validações:** Idade mínima/máxima, tempo mínimo, transição automática

---

**Status:** ✅ Proposta completa incluindo sistema infantil e adulto  
**Recomendação:** Opção 2 (Schema Simplificado) - Balanceia simplicidade e flexibilidade

