# 🎯 Admin Onboarding & Setup Guide - Proposta
**Inspirado em:** Exemplos de onboarding modernos (Welcome screens + Tasks Inbox)  
**Data:** Janeiro 2025  
**Objetivo:** Guiar gestor da escola através da configuração inicial do sistema

---

## 📊 Análise das Referências

### **Padrões Identificados nas Imagens:**

1. **Welcome Screen com Progresso**
   - Título de boas-vindas personalizado
   - Barra de progresso visual (ex: "50% completo")
   - Lista de passos com status (✓ completo / pendente)
   - Botões de ação direta para cada passo
   - Design limpo e claro

2. **Tasks Inbox**
   - Lista numerada de tarefas (TASK 1, TASK 2, etc.)
   - Status visual (completo ✓, pendente ○)
   - Descrição clara de cada tarefa
   - Indicador de progresso geral (ex: "1/15 tasks completed")
   - Data de vencimento (opcional)
   - Design em lista vertical com linha conectando tarefas

### **Pontos Fortes:**
- ✅ Progresso visual claro
- ✅ Passos objetivos e acionáveis
- ✅ Status transparente (o que está feito, o que falta)
- ✅ Navegação direta para cada ação
- ✅ Senso de urgência/priorização (due dates)

---

## 🎯 Análise: O Que Uma Escola Precisa Configurar

### **Ordem Lógica de Configuração:**

Baseado no PRD e na estrutura de dados, uma escola precisa:

1. **Configurar Dados da Empresa** (se ainda não feito)
   - Nome da escola
   - Chave PIX para cobrança

2. **Criar Planos e Preços**
   - Produtos (ex: "Mensalidade Jiu-Jitsu")
   - Preços (valores mensais)

3. **Criar Alunos**
   - Cadastrar alunos
   - Dados básicos (nome, email, etc.)

4. **Criar Assinaturas**
   - Vincular alunos a planos/preços
   - Definir período inicial

5. **Criar Aulas**
   - Definir horários semanais
   - Nome e descrição das aulas

6. **Configurar Graduações** (opcional para MVP, mas importante)
   - Níveis de faixa
   - Ordem de graduação

---

## 💡 Proposta de Onboarding para Gonjiu

### **Estrutura: 2 Abordagens Combinadas**

#### **Abordagem 1: Welcome Card no Dashboard (Imagem 1)**
- Aparece no topo do dashboard quando setup incompleto
- Progresso geral visível
- Botões rápidos para próximos passos

#### **Abordagem 2: Tasks Inbox (Imagem 2)**
- Lista detalhada de tarefas
- Status individual de cada item
- Navegação para telas específicas

---

## 📋 Passos Detalhados do Onboarding

### **TASK 1: Configurar Dados da Escola** 
**Prioridade:** 🔴 **ALTA** (necessário para cobrança)

- **Descrição:** "Configure o nome da escola e chave PIX para receber pagamentos"
- **Status:** ✅ Completo / ❌ Pendente
- **Ação:** Botão "Configurar Escola" → Tela de configuração da company
- **Verificação:** `company.name` e `company.pix_key` preenchidos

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

### **TASK 3: Cadastrar Primeiro Aluno**
**Prioridade:** 🔴 **ALTA** (pré-requisito para assinaturas)

- **Descrição:** "Cadastre seu primeiro aluno no sistema"
- **Status:** ✅ Completo / ❌ Pendente
- **Ação:** Botão "Cadastrar Aluno" → Tela de criação de aluno
- **Verificação:** Existe pelo menos 1 `profile` com `role = 'student'` na company

**Por que terceiro?**
- Necessário antes de criar assinaturas
- Sem alunos, o sistema não tem propósito

---

### **TASK 4: Criar Primeira Assinatura**
**Prioridade:** 🔴 **ALTA** (necessário para check-in funcionar)

- **Descrição:** "Vincule um aluno a um plano para começar a cobrança automática"
- **Status:** ✅ Completo / ❌ Pendente
- **Ação:** Botão "Criar Assinatura" → Tela de criação de assinatura
- **Verificação:** Existe pelo menos 1 `subscription` com `status = 'active'` na company

**Por que quarto?**
- Permite que alunos façam check-in
- Inicia o ciclo de cobrança automática

---

### **TASK 5: Criar Primeira Aula**
**Prioridade:** 🟡 **MÉDIA** (necessário para check-in)

- **Descrição:** "Defina horários semanais das aulas (ex: Segunda 19h, Quarta 19h)"
- **Status:** ✅ Completo / ❌ Pendente
- **Ação:** Botão "Criar Aula" → Tela de criação de aula
- **Verificação:** Existe pelo menos 1 `class` ativa na company

**Por que quinto?**
- Necessário para alunos fazerem check-in
- Define quando as aulas acontecem

---

### **TASK 6: Configurar Graduações** (Opcional para MVP)
**Prioridade:** 🟢 **BAIXA** (melhora experiência, não bloqueia funcionalidades)

- **Descrição:** "Configure os níveis de faixa da sua escola (ex: Branca, Azul, Roxa...)"
- **Status:** ✅ Completo / ❌ Pendente
- **Ação:** Botão "Configurar Graduações" → Tela de graduações
- **Verificação:** Existe pelo menos 1 `graduation_level` na company

**Por que último?**
- Não bloqueia funcionalidades core
- Melhora experiência de acompanhamento de progresso

---

## 🎨 Design Proposto

### **Quando Mostrar o Onboarding:**

```typescript
// Lógica: Mostrar onboarding se setup incompleto
const isSetupComplete = 
  company.pix_key && 
  hasProducts(company.id) && 
  hasStudents(company.id) && 
  hasSubscriptions(company.id) && 
  hasClasses(company.id);
```

**Regras:**
- ✅ Mostrar no topo do dashboard se `!isSetupComplete`
- ✅ Esconder quando todos os passos críticos (1-5) estiverem completos
- ✅ TASK 6 (Graduações) pode ficar como "Recomendado" mesmo após setup completo

---

### **Layout Proposto:**

#### **Versão 1: Welcome Card (Dashboard Top)**

```
┌─────────────────────────────────────────────────────┐
│ Welcome, [Nome do Admin]! 👋                        │
│ Configure sua escola em poucos passos               │
├─────────────────────────────────────────────────────┤
│ Setup da Escola                                     │
│ ████████░░░░░░░░ 60% completo                       │
│                                                     │
│ ✓ Configurar dados da escola                       │
│   [Configurar Escola]                               │
│                                                     │
│ ✓ Criar planos e preços                            │
│   [Criar Plano]                                     │
│                                                     │
│ ○ Cadastrar primeiro aluno                         │
│   [Cadastrar Aluno]                                 │
│                                                     │
│ ○ Criar primeira assinatura                        │
│   [Criar Assinatura]                                │
│                                                     │
│ ○ Criar primeira aula                              │
│   [Criar Aula]                                      │
└─────────────────────────────────────────────────────┘
```

#### **Versão 2: Tasks Inbox (Mais Detalhada)**

```
┌─────────────────────────────────────────────────────┐
│ Setup da Escola                                     │
│ Complete os passos para começar a usar o sistema    │
│                                                     │
│ Progresso: ████████░░░░░░░░ 3/6 tarefas completas  │
│                                                     │
│ ──────────────────────────────────────────────────  │
│                                                     │
│ ✓ TASK 1: Configurar dados da escola              │
│   Configure o nome da escola e chave PIX para      │
│   receber pagamentos                               │
│   [Configurar Escola] →                            │
│                                                     │
│ ✓ TASK 2: Criar planos e preços                   │
│   Crie planos e defina valores mensais             │
│   [Criar Plano] →                                  │
│                                                     │
│ ○ TASK 3: Cadastrar primeiro aluno                │
│   Cadastre seu primeiro aluno no sistema           │
│   [Cadastrar Aluno] →                              │
│                                                     │
│ ○ TASK 4: Criar primeira assinatura               │
│   Vincule um aluno a um plano                      │
│   [Criar Assinatura] →                             │
│                                                     │
│ ○ TASK 5: Criar primeira aula                     │
│   Defina horários semanais das aulas               │
│   [Criar Aula] →                                   │
│                                                     │
│ ○ TASK 6: Configurar graduações (Recomendado)     │
│   Configure os níveis de faixa da escola           │
│   [Configurar Graduações] →                        │
└─────────────────────────────────────────────────────┘
```

---

## 🔧 Implementação Técnica

### **1. Endpoint API para Verificar Status do Setup**

```typescript
// apps/api/src/routes/setup.ts
GET /setup/status

Response:
{
  isComplete: boolean,
  progress: number, // 0-100
  tasks: [
    {
      id: 'company',
      title: 'Configurar dados da escola',
      description: '...',
      completed: boolean,
      required: boolean,
    },
    // ...
  ]
}
```

### **2. Componente React Native**

```typescript
// apps/mobile/components/SetupGuide.tsx
interface SetupGuideProps {
  companyId: string;
  onTaskPress: (taskId: string) => void;
}

export function SetupGuide({ companyId, onTaskPress }: SetupGuideProps) {
  const { data: setupStatus } = useSetupStatus(companyId);
  
  if (setupStatus?.isComplete) {
    return null; // Não mostra se completo
  }
  
  return (
    <View style={styles.container}>
      {/* Welcome header */}
      {/* Progress bar */}
      {/* Task list */}
    </View>
  );
}
```

### **3. Integração no Dashboard**

```typescript
// apps/mobile/app/(admin)/dashboard.tsx
export default function AdminDashboardScreen() {
  const { user } = useAuth();
  
  return (
    <Screen>
      <SetupGuide 
        companyId={user.company_id}
        onTaskPress={(taskId) => {
          // Navegar para tela correspondente
          router.push(`/admin/${getRouteForTask(taskId)}`);
        }}
      />
      
      {/* Resto do dashboard */}
    </Screen>
  );
}
```

---

## 📊 Lógica de Verificação por Tarefa

### **TASK 1: Dados da Empresa**
```sql
SELECT name, pix_key 
FROM companies 
WHERE id = $1;
-- Completo se: name IS NOT NULL AND pix_key IS NOT NULL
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

### **TASK 3: Alunos**
```sql
SELECT COUNT(*) 
FROM profiles 
WHERE company_id = $1 
  AND role = 'student';
-- Completo se: COUNT > 0
```

### **TASK 4: Assinaturas**
```sql
SELECT COUNT(*) 
FROM subscriptions s
JOIN profiles p ON p.id = s.profile_id
WHERE p.company_id = $1 
  AND s.status = 'active';
-- Completo se: COUNT > 0
```

### **TASK 5: Aulas**
```sql
SELECT COUNT(*) 
FROM classes 
WHERE company_id = $1 
  AND active = true;
-- Completo se: COUNT > 0
```

### **TASK 6: Graduações**
```sql
SELECT COUNT(*) 
FROM graduation_levels 
WHERE company_id = $1;
-- Completo se: COUNT > 0 (opcional)
```

---

## 🎯 Priorização e Bloqueios

### **Ordem de Dependências:**

```
Company Data (TASK 1)
    ↓
Planos/Preços (TASK 2) ────┐
    ↓                       │
Alunos (TASK 3) ────────────┤
    ↓                       │
Assinaturas (TASK 4) ←──────┘
    ↓
Aulas (TASK 5)
    ↓
Graduações (TASK 6) [Opcional]
```

### **Bloqueios:**
- ✅ TASK 2-6 não podem ser completadas sem TASK 1
- ✅ TASK 4 não pode ser completada sem TASK 2 e 3
- ✅ Check-in não funciona sem TASK 4 e 5

---

## 💬 Sugestões de Melhorias (Futuro)

1. **Tutorial Interativo**
   - Tooltips/explicações ao passar mouse
   - Tour guiado na primeira vez

2. **Exemplos Pré-populados**
   - Opção de criar dados de exemplo
   - Templates de planos comuns

3. **Importação de Dados**
   - Importar alunos via CSV
   - Migrar de planilha Excel

4. **Progresso Persistente**
   - Salvar progresso mesmo se sair
   - Continuar de onde parou

5. **Notificações**
   - Lembrete se setup incompleto há X dias
   - Sugestões baseadas em uso

---

## ✅ Próximos Passos de Implementação

1. **Criar endpoint `/setup/status`** na API
   - Implementar lógica de verificação
   - Retornar status de cada tarefa

2. **Criar componente `SetupGuide`** no mobile
   - Layout similar às referências
   - Integrar com endpoint

3. **Integrar no Dashboard Admin**
   - Mostrar quando setup incompleto
   - Esconder quando completo

4. **Criar telas de configuração** (se não existirem)
   - Configurar company
   - Criar produtos/preços
   - Criar alunos
   - Criar assinaturas
   - Criar aulas

5. **Testar fluxo completo**
   - Validar verificações
   - Testar navegação
   - Validar UX

---

**Status:** ✅ Proposta completa e pronta para implementação  
**Prioridade:** 🟡 **MÉDIA-ALTA** - Melhora significativamente a experiência de onboarding

