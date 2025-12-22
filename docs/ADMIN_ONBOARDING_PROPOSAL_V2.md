# 🎯 Admin Onboarding & Setup Guide - Proposta V2 (Ajustada)
**Data:** Janeiro 2025  
**Ajustes:** Graduações default, dados da escola expandidos, aluno+assinatura combinados

---

## 🔄 Ajustes Realizados

### **1. Graduações com Default Pré-configurado**
- ✅ Seed padrão BJJ (Branca, Azul, Roxa, Marrom, Preta)
- ✅ Criar automaticamente ao criar nova company
- ✅ Opção de personalizar depois (editar/deletar)

### **2. Dados da Escola Expandidos**
- ✅ Nome da escola (obrigatório)
- ✅ Chave PIX (obrigatório para cobrança)
- 💡 **Sugestões adicionais** (opcional para MVP):
  - Endereço
  - Telefone
  - CNPJ
  - Logo/Avatar

### **3. Cadastro de Aluno + Assinatura Combinados**
- ✅ Tarefa única: "Cadastrar primeiro aluno (com assinatura)"
- ✅ Tarefa 3 e 4 combinadas (faz sentido pelo UC09)

---

## 📋 Passos Revistos do Onboarding

### **TASK 1: Configurar Dados da Escola** 
**Prioridade:** 🔴 **ALTA** (necessário para cobrança)

- **Descrição:** "Configure o nome da escola e chave PIX para receber pagamentos"
- **Campos Obrigatórios:**
  - Nome da escola (`companies.name`)
  - Chave PIX (`companies.pix_key`)
- **Campos Opcionais (MVP futuro):**
  - Endereço
  - Telefone
  - CNPJ
- **Status:** ✅ Completo / ❌ Pendente
- **Ação:** Botão "Configurar Escola" → Tela de configuração da company
- **Verificação:** `company.name IS NOT NULL AND company.pix_key IS NOT NULL`

**Por que primeiro?**
- PIX é necessário para gerar faturas
- Nome da escola aparece em emails/comunicações

---

### **TASK 2: Criar Planos e Preços**
**Prioridade:** 🔴 **ALTA** (pré-requisito para assinaturas)

- **Descrição:** "Crie planos e defina valores mensais (ex: Mensalidade R$ 150)"
- **Status:** ✅ Completo / ❌ Pendente
- **Ação:** Botão "Criar Plano" → Tela de criação de produto/preço
- **Verificação:** Existe pelo menos 1 `product` ativo com 1 `price` ativo na company

**Por que segundo?**
- Necessário antes de criar assinaturas
- Define o que será cobrado

---

### **TASK 3: Cadastrar Primeiro Aluno (com Assinatura)**
**Prioridade:** 🔴 **ALTA** (combina criação de aluno + assinatura)

- **Descrição:** "Cadastre seu primeiro aluno e vincule a um plano para iniciar cobrança automática"
- **Status:** ✅ Completo / ❌ Pendente
- **Ação:** Botão "Cadastrar Aluno" → Tela de criação de aluno com opção de criar assinatura
- **Verificação:** 
  - Existe pelo menos 1 `profile` com `role = 'student'` na company
  - E existe pelo menos 1 `subscription` com `status = 'active'` para esse aluno

**Por que terceiro?**
- Necessário para o sistema funcionar (sem alunos não há propósito)
- Assinatura permite check-in e gera faturas automaticamente
- **Nota:** Segue UC09 do PRD - "Admin cria aluno e assinatura" como ação única

---

### **TASK 4: Criar Primeira Aula**
**Prioridade:** 🟡 **MÉDIA** (necessário para check-in)

- **Descrição:** "Defina horários semanais das aulas (ex: Segunda 19h, Quarta 19h)"
- **Status:** ✅ Completo / ❌ Pendente
- **Ação:** Botão "Criar Aula" → Tela de criação de aula
- **Verificação:** Existe pelo menos 1 `class` ativa na company

**Por que quarto?**
- Necessário para alunos fazerem check-in
- Define quando as aulas acontecem

---

### **TASK 5: Personalizar Graduações** (Opcional)
**Prioridade:** 🟢 **BAIXA** (já vem pré-configurado)

- **Descrição:** "Personalize as graduações da sua escola (opcional - já vem com padrão BJJ)"
- **Status:** ✅ Completo / ⚙️ Usando padrão / ❌ Pendente
- **Ação:** Botão "Personalizar Graduações" → Tela de graduações
- **Verificação:** 
  - ✅ Completo se: Graduações foram editadas OU está usando padrão (sempre true se seed rodou)
  - **Nota:** Esta tarefa é sempre "completa" se graduações padrão foram criadas

**Lógica:**
- Graduações padrão são criadas automaticamente ao criar company (via seed/trigger)
- Admin pode personalizar se quiser
- Para onboarding, consideramos "completo" se existe pelo menos 1 graduação

**Por que último e opcional?**
- Já vem pré-configurado (Branca, Azul, Roxa, Marrom, Preta)
- Não bloqueia funcionalidades core
- Melhora experiência de acompanhamento de progresso

---

## 🔧 Implementação Técnica - Graduações Default

### **Opção 1: Seed Automático ao Criar Company (Recomendado)**

Criar função ou trigger que insere graduações padrão quando uma nova company é criada:

```sql
-- Migration: criar função para inserir graduações padrão
CREATE OR REPLACE FUNCTION create_default_graduation_levels(company_uuid UUID)
RETURNS void AS $$
BEGIN
  INSERT INTO graduation_levels (company_id, name, belt_color, order_index) VALUES
    (company_uuid, 'Branca', 'white', 1),
    (company_uuid, 'Azul', 'blue', 2),
    (company_uuid, 'Roxa', 'purple', 3),
    (company_uuid, 'Marrom', 'brown', 4),
    (company_uuid, 'Preta', 'black', 5)
  ON CONFLICT (company_id, order_index) DO NOTHING;
END;
$$ LANGUAGE plpgsql;

-- Trigger que executa após inserir company
CREATE OR REPLACE FUNCTION on_company_created()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM create_default_graduation_levels(NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_create_default_graduations
  AFTER INSERT ON companies
  FOR EACH ROW
  EXECUTE FUNCTION on_company_created();
```

**Vantagens:**
- ✅ Automático
- ✅ Não requer ação do admin
- ✅ Sempre consistente

---

### **Opção 2: Seed Manual na API (Alternativa)**

Quando admin cria company via API, a API cria as graduações:

```typescript
// apps/api/src/routes/companies.ts
router.post('/', async (req, res) => {
  // ... criar company
  
  // Criar graduações padrão
  const defaultGraduations = [
    { name: 'Branca', belt_color: 'white', order_index: 1 },
    { name: 'Azul', belt_color: 'blue', order_index: 2 },
    { name: 'Roxa', belt_color: 'purple', order_index: 3 },
    { name: 'Marrom', belt_color: 'brown', order_index: 4 },
    { name: 'Preta', belt_color: 'black', order_index: 5 },
  ];
  
  for (const grad of defaultGraduations) {
    await supabase.from('graduation_levels').insert({
      company_id: company.id,
      ...grad,
    });
  }
});
```

**Vantagens:**
- ✅ Mais controle
- ✅ Pode incluir lógica adicional
- ❌ Requer API para criar company (se não criar via SQL)

---

## 📊 Estrutura Final de Onboarding (5 Tarefas)

### **Resumo:**

1. **Configurar Dados da Escola** (nome + PIX) - 🔴 ALTA
2. **Criar Planos e Preços** - 🔴 ALTA
3. **Cadastrar Primeiro Aluno (com Assinatura)** - 🔴 ALTA
4. **Criar Primeira Aula** - 🟡 MÉDIA
5. **Personalizar Graduações** - 🟢 BAIXA (sempre completo se seed rodou)

### **Progresso:**
- **Tarefas Críticas (1-3):** 3 tarefas
- **Tarefas Importantes (4):** 1 tarefa
- **Tarefas Opcionais (5):** 1 tarefa (mas sempre completa)

### **Setup Completo:**
- Considera completo quando tarefas 1-4 estão feitas
- Tarefa 5 é opcional e já vem pré-configurada

---

## 🎨 Design Atualizado

### **Layout Proposto (Versão Simplificada - 5 Tarefas):**

```
┌─────────────────────────────────────────────────────┐
│ Welcome, [Nome do Admin]! 👋                        │
│ Configure sua escola em poucos passos               │
├─────────────────────────────────────────────────────┤
│ Setup da Escola                                     │
│ ████████░░░░░░░░ 60% completo (3/5 tarefas)        │
│                                                     │
│ ✓ TASK 1: Configurar dados da escola              │
│   Configure nome e chave PIX                       │
│   [Editar] →                                       │
│                                                     │
│ ✓ TASK 2: Criar planos e preços                   │
│   Defina valores mensais                           │
│   [Criar Plano] →                                  │
│                                                     │
│ ○ TASK 3: Cadastrar primeiro aluno                │
│   Cadastre aluno e vincule a um plano              │
│   [Cadastrar Aluno] →                              │
│                                                     │
│ ○ TASK 4: Criar primeira aula                     │
│   Defina horários semanais                         │
│   [Criar Aula] →                                   │
│                                                     │
│ ✓ TASK 5: Personalizar graduações                 │
│   Já configurado com padrão BJJ                    │
│   [Personalizar] →                                 │
└─────────────────────────────────────────────────────┘
```

---

## 🔧 Lógica de Verificação Atualizada

### **TASK 1: Dados da Empresa**
```sql
SELECT name, pix_key 
FROM companies 
WHERE id = $1;
-- Completo se: name IS NOT NULL AND pix_key IS NOT NULL AND pix_key != ''
```

### **TASK 2: Planos e Preços**
```sql
SELECT COUNT(*) 
FROM products p
JOIN prices pr ON pr.product_id = p.id
WHERE p.company_id = $1 
  AND p.active = true 
  AND pr.active = true;
-- Completo se: COUNT > 0
```

### **TASK 3: Aluno com Assinatura**
```sql
-- Verifica se existe aluno COM assinatura ativa
SELECT COUNT(*) 
FROM profiles p
JOIN subscriptions s ON s.profile_id = p.id
WHERE p.company_id = $1 
  AND p.role = 'student'
  AND s.status = 'active';
-- Completo se: COUNT > 0
```

### **TASK 4: Aulas**
```sql
SELECT COUNT(*) 
FROM classes 
WHERE company_id = $1 
  AND active = true;
-- Completo se: COUNT > 0
```

### **TASK 5: Graduações**
```sql
SELECT COUNT(*) 
FROM graduation_levels 
WHERE company_id = $1;
-- Completo se: COUNT > 0 (sempre true se seed rodou)
-- Para onboarding: sempre mostra como completo se >= 1 graduação existe
```

---

## 📝 Sobre Dados da Escola - Sugestões

### **Campos Atuais (MVP Mínimo):**
- ✅ `name` (TEXT NOT NULL) - Nome da escola
- ✅ `pix_key` (TEXT) - Chave PIX para receber pagamentos

### **Campos Adicionais Sugeridos (MVP Futuro):**
- 💡 `address` (TEXT) - Endereço completo
- 💡 `phone` (TEXT) - Telefone de contato
- 💡 `email` (TEXT) - Email institucional
- 💡 `cnpj` (TEXT) - CNPJ (útil para faturas)
- 💡 `logo_url` (TEXT) - URL do logo (opcional)

**Recomendação para MVP:**
- Manter apenas `name` e `pix_key` (já implementado)
- Adicionar campos adicionais em migration futura se necessário
- TASK 1 do onboarding valida apenas `name` e `pix_key` (suficiente para MVP)

---

## ✅ Checklist de Implementação

### **1. Graduações Default**
- [ ] Criar migration com trigger/função para criar graduações padrão
- [ ] Testar que graduações são criadas automaticamente
- [ ] Atualizar seed.sql para não duplicar (ou usar ON CONFLICT)

### **2. Onboarding Component**
- [ ] Criar endpoint `/setup/status` na API
- [ ] Implementar lógica de verificação das 5 tarefas
- [ ] Criar componente `SetupGuide` no mobile
- [ ] Integrar no dashboard admin

### **3. Telas de Configuração**
- [ ] Tela de configuração da company (TASK 1)
- [ ] Tela de criação de produto/preço (TASK 2)
- [ ] Tela de criação de aluno COM assinatura (TASK 3)
- [ ] Tela de criação de aula (TASK 4)
- [ ] Tela de personalização de graduações (TASK 5)

### **4. Testes**
- [ ] Testar criação de company com graduações automáticas
- [ ] Testar verificação de status do setup
- [ ] Testar navegação entre tarefas
- [ ] Validar que onboarding some quando completo

---

**Status:** ✅ Proposta ajustada e pronta para implementação  
**Mudanças principais:** Graduações default, aluno+assinatura combinados, 5 tarefas ao invés de 6

