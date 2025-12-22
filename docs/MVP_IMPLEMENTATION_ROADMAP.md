# 🗺️ MVP Implementation Roadmap - Visão Completa
**Baseado em:** `prd-gonjiu-mvp.md`  
**Última Atualização:** Janeiro 2025  
**Status Geral do MVP:** 🟡 **~45% Completo**

---

## 📊 Visão Executiva

| Categoria | Progresso | Status |
|-----------|-----------|--------|
| **Infraestrutura** | 100% | ✅ Completo |
| **Autenticação** | 90% | 🟢 Quase Pronto |
| **API Backend** | 40% | 🟡 Em Progresso |
| **Mobile Frontend** | 50% | 🟡 Em Progresso |
| **Worker/Jobs** | 50% | 🟡 Parcial |
| **Documentação** | 85% | 🟢 Boa |

**Estimativa para MVP Completo:** 4-6 semanas (dependendo do time)

---

## 1. Objetivo do Produto ✅

**Status:** ✅ Definido e documentado

**Requisitos:**
- ✅ Sistema operacional e financeiro definido
- ✅ Foco em escolas de jiu-jitsu com turmas infantis
- ✅ Suporte a alunos adultos e crianças
- ✅ Atendimento ao pagador real (pai/responsável)
- ✅ Eliminação de controle manual

**Métricas de Sucesso:**
- ⏳ Ainda não testado em produção
- ⏳ Aguardando implementação completa

---

## 2. Requisitos Funcionais - Mapeamento PRD → Implementação

### 2.1 Autenticação 🟢 **90% Completo**

#### UC01 — Login

| Requisito PRD | Status | Implementação | Notas |
|---------------|--------|---------------|-------|
| Login obrigatório | ✅ | `apps/mobile/app/login.tsx` | Fluxo OTP implementado |
| Sessão persistente | ✅ | `apps/mobile/hooks/useAuth.tsx` | AsyncStorage + verificação |
| Logout | ✅ | `apps/api/src/routes/auth.ts` | Invalida sessão no Supabase |

**Arquivos:**
- ✅ `apps/mobile/app/login.tsx` - Tela de email
- ✅ `apps/mobile/app/login-otp.tsx` - Tela de OTP (6 dígitos)
- ✅ `apps/mobile/app/user-not-found.tsx` - Tela quando email não existe
- ✅ `apps/mobile/hooks/useAuth.tsx` - Hook de autenticação
- ✅ `apps/api/src/routes/auth.ts` - Endpoints: `/send-otp`, `/verify-otp`, `/logout`, `/me`, `/check-email`

**Pendências (P1 - Não bloqueador):**
- [ ] Timeout nas requisições (10s)
- [ ] Retry automático em caso de falha
- [ ] Rate limiting na API (abuso de `/send-otp`)
- [ ] Mensagens de erro mais específicas

**Testes Necessários:**
- [ ] Fluxo completo: email → OTP → sessão criada
- [ ] Persistência após recarregar app
- [ ] Logout invalida sessão corretamente

---

### 2.2 Gestão de Aulas 🟡 **60% Completo**

#### UC03 — Visualização de aulas

| Requisito PRD | Status | Implementação | Notas |
|---------------|--------|---------------|-------|
| Criar aula | ❌ | Não implementado | Precisa rotas API + tela admin |
| Listar por data | ✅ | `apps/mobile/app/(student)/classes.tsx` | Tela com dados mockados |
| Associar presenças | ✅ | Integrado com check-ins | Status de check-in visível |

**Arquivos:**
- ✅ `apps/mobile/app/(student)/classes.tsx` - Lista de aulas (aluno) - **COM DADOS MOCKADOS**
- ✅ Navegação temporal (semana anterior/próxima)
- ✅ Indicadores de check-in realizado
- ✅ Badges de status (check-in, realizada)
- [ ] `apps/api/src/routes/classes.ts` - CRUD de aulas
- [ ] `apps/api/src/routes/class-occurrences.ts` - Ocorrências semanais
- [ ] `apps/mobile/app/(admin)/classes.tsx` - CRUD de aulas (admin)
- [ ] Job para criar `class_occurrences` semanalmente

**Dependências:**
- Banco de dados já tem tabelas `classes` e `class_occurrences`
- Precisa implementar rotas API
- Tela mobile funcional com dados mockados

**Prioridade:** 🔴 **ALTA** - Core feature do MVP

---

### 2.3 Check-in 🟡 **70% Completo**

#### UC04 — Check-in do aluno

| Requisito PRD | Status | Implementação | Notas |
|---------------|--------|---------------|-------|
| Um check-in por aula | ✅ | `apps/api/src/routes/check-ins.ts` | Validação implementada |
| Validação de assinatura | ✅ | `apps/api/src/routes/check-ins.ts` | Verifica status + tolerância |
| Registro imutável | ✅ | Banco de dados | Constraint no DB |

**Arquivos:**
- ✅ `apps/api/src/routes/check-ins.ts` - Endpoints: POST `/`, GET `/`, GET `/validate/:id`
- ❌ `apps/mobile/app/(student)/check-in.tsx` - Tela de check-in (não implementada)
- ❌ `apps/mobile/components/CheckInButton.tsx` - Componente (não implementado)

**Regras Implementadas:**
- ✅ Verifica subscription `active` ou `past_due` dentro de 7 dias
- ✅ Previne check-in duplicado na mesma `class_occurrence`
- ✅ Validação antes de criar check-in

**Pendências:**
- [ ] Tela mobile para fazer check-in
- [ ] Integração na home do aluno
- [ ] Feedback visual (sucesso/erro)
- [ ] Lista de aulas disponíveis para check-in

**Prioridade:** 🔴 **ALTA** - Core feature do MVP

---

### 2.4 Progresso do Aluno 🟡 **70% Completo**

#### UC05 — Visualização de progresso

| Requisito PRD | Status | Implementação | Notas |
|---------------|--------|---------------|-------|
| Graduação atual | ✅ | `apps/mobile/app/(student)/progress.tsx` | **COM DADOS MOCKADOS** |
| Histórico de graduações | ✅ | `apps/mobile/app/(student)/progress.tsx` | **COM DADOS MOCKADOS** |
| Histórico de presenças | ✅ | `apps/api/src/routes/check-ins.ts` | GET `/` retorna check-ins |
| Estatísticas de presença | ✅ | `apps/mobile/app/(student)/progress.tsx` | Gráficos e estatísticas |

**Arquivos:**
- ✅ `apps/api/src/routes/check-ins.ts` - GET `/` retorna histórico de check-ins
- ✅ `apps/mobile/app/(student)/progress.tsx` - Tela de progresso completa - **COM DADOS MOCKADOS**
- ✅ `apps/mobile/app/(student)/check-ins.tsx` - Histórico completo de check-ins - **COM DADOS MOCKADOS**
- ✅ Estatísticas mensais (check-ins, frequência, sequência)
- ✅ Gráfico de presença semanal
- ✅ Estatísticas da semana atual
- [ ] `apps/api/src/routes/progress.ts` - Endpoint de progresso (não implementado)
- [ ] Integração com dados reais da API

**Pendências:**
- [ ] Rota API para graduação atual
- [ ] Rota API para histórico de graduações
- [ ] Integração das telas com dados reais

**Prioridade:** 🟡 **MÉDIA** - Importante mas não crítico para MVP

---

### 2.5 Produtos, Preços e Assinaturas 🔴 **20% Completo**

#### UC08 — Admin cria plano e preço
#### UC09 — Admin cria aluno e assinatura

| Requisito PRD | Status | Implementação | Notas |
|---------------|--------|---------------|-------|
| Produtos (Stripe-like) | ❌ | Não implementado | Tabelas existem no DB |
| Preços (recorrente) | ❌ | Não implementado | Tabelas existem no DB |
| Assinaturas (active/past_due/canceled) | ❌ | Não implementado | Tabelas existem no DB |

**Arquivos Necessários:**
- [ ] `apps/api/src/routes/products.ts` - CRUD de produtos
- [ ] `apps/api/src/routes/prices.ts` - CRUD de preços
- [ ] `apps/api/src/routes/subscriptions.ts` - CRUD de assinaturas
- [ ] `apps/mobile/app/(admin)/products.tsx` - Gerenciar produtos
- [ ] `apps/mobile/app/(admin)/students.tsx` - CRUD de alunos
- [ ] `apps/mobile/app/(admin)/subscriptions.tsx` - Criar assinaturas

**Dependências:**
- Banco de dados já tem todas as tabelas necessárias
- Precisa implementar toda a lógica de negócio

**Prioridade:** 🔴 **ALTA** - Essencial para cobrança e check-in

---

### 2.6 Faturas 🟢 **85% Completo**

#### UC06 — Visualização de faturas
#### UC10 — Geração automática de faturas
#### UC11 — Inadimplência
#### UC12 — Admin quita fatura

| Requisito PRD | Status | Implementação | Notas |
|---------------|--------|---------------|-------|
| Geradas automaticamente | ✅ | `apps/worker/jobs/generate-invoices.ts` | Job diário implementado |
| Status (open/paid/overdue) | ✅ | Banco de dados + API | Enum definido |
| Marca fatura vencida | ✅ | `apps/worker/jobs/mark-overdue-invoices.ts` | Job diário implementado |
| Listar faturas | ✅ | `apps/mobile/app/(student)/invoices.tsx` | **COM DADOS MOCKADOS** |
| Ver fatura individual | ✅ | `apps/mobile/app/(student)/invoices/[id].tsx` | **COM DADOS MOCKADOS** |
| Quitar fatura (admin) | ✅ | `apps/api/src/routes/invoices.ts` | PATCH `/:id` implementado |
| Copiar chave Pix | ✅ | `apps/mobile/app/(student)/invoices/[id].tsx` | Implementado |
| QR Code PIX | ⚠️ | Placeholder criado | Estrutura pronta, aguardando implementação |
| Confirmação de pagamento (guardian) | ✅ | `apps/api/src/routes/invoices.ts` | PATCH permite guardian |

**Arquivos:**
- ✅ `apps/api/src/routes/invoices.ts` - CRUD completo
- ✅ `apps/worker/jobs/generate-invoices.ts` - Geração automática
- ✅ `apps/worker/jobs/mark-overdue-invoices.ts` - Marca vencidas
- ✅ `apps/mobile/app/(student)/invoices.tsx` - Tela de faturas - **COM DADOS MOCKADOS**
- ✅ `apps/mobile/app/(student)/invoices/[id].tsx` - Detalhes da fatura - **COM DADOS MOCKADOS**
- ❌ `apps/mobile/app/(admin)/invoices.tsx` - Gerenciar faturas (não implementada)

**Pendências:**
- [ ] Integração com dados reais da API
- [ ] Tela admin para quitar faturas
- [ ] QR Code PIX funcional (placeholder criado)

**Prioridade:** 🔴 **ALTA** - Core feature financeira

---

### 2.7 Cobrança Automática ✅ **100% Completo**

#### UC10 — Geração automática de faturas
#### UC11 — Inadimplência

| Requisito PRD | Status | Implementação | Notas |
|---------------|--------|---------------|-------|
| Job: generate_invoices | ✅ | `apps/worker/jobs/generate-invoices.ts` | Diário, idempotente |
| Job: mark_overdue_invoices | ✅ | `apps/worker/jobs/mark-overdue-invoices.ts` | Diário, idempotente |
| Nenhuma cobrança síncrona | ✅ | Jobs assíncronos | Conforme especificado |

**Arquivos:**
- ✅ `apps/worker/` - Estrutura completa de jobs
- ✅ `apps/worker/jobs/generate-invoices.ts` - Implementado
- ✅ `apps/worker/jobs/mark-overdue-invoices.ts` - Implementado

**Status:** ✅ **Completo e funcional**

---

### 2.8 Responsável (Guardian) 🔴 **0% Completo**

#### UC02 — Responsável seleciona aluno
#### UC07 — Confirmação de pagamento

| Requisito PRD | Status | Implementação | Notas |
|---------------|--------|---------------|-------|
| Login próprio | ✅ | Usa mesmo fluxo de autenticação | Role `guardian` |
| Vínculo com alunos | ❌ | Tabela existe, mas sem UI | `profile_guardians` |
| Acesso somente leitura | ❌ | Não implementado | Precisa validação em rotas |
| Seleção de aluno | ❌ | Não implementado | Precisa tela mobile |
| Confirmação de pagamento | ✅ | `apps/api/src/routes/invoices.ts` | PATCH permite guardian |

**Arquivos Necessários:**
- [ ] `apps/mobile/app/(guardian)/select-student.tsx` - Selecionar aluno
- [ ] `apps/mobile/app/(guardian)/home.tsx` - Home do guardian
- [ ] `apps/api/src/routes/guardians.ts` - Rotas específicas (opcional)
- [ ] Middleware/validação de acesso guardian → aluno

**Dependências:**
- Banco de dados já tem `profile_guardians`
- Precisa implementar telas e validações

**Prioridade:** 🟡 **MÉDIA** - Importante mas pode vir depois do core

---

## 3. Requisitos Não Funcionais

### 3.1 Segurança 🟢 **90% Completo**

| Requisito PRD | Status | Implementação | Notas |
|---------------|--------|---------------|-------|
| RLS por `company` | ✅ | Migrations aplicadas | Row Level Security configurado |
| Responsável só acessa alunos vinculados | ⚠️ | Parcial | Tabela existe, precisa validação |
| Aluno só acessa seus dados | ✅ | Middleware `authenticate` | Implementado nas rotas |

**Pendências:**
- [ ] Validação explícita de guardian → aluno em todas as rotas
- [ ] Testes de segurança (penetration testing)
- [ ] Rate limiting global na API

---

### 3.2 Confiabilidade 🟢 **80% Completo**

| Requisito PRD | Status | Implementação | Notas |
|---------------|--------|---------------|-------|
| Faturas imutáveis após pagamento | ✅ | Validação no PATCH | Status `paid` não pode ser alterado |
| Histórico auditável | ✅ | Timestamps (`created_at`, `updated_at`) | Todas as tabelas |
| Sem delete físico | ✅ | Soft delete ou sem delete | Estratégia definida |

**Status:** ✅ **Bem implementado**

---

### 3.3 Performance 🟡 **50% Completo**

| Requisito PRD | Status | Implementação | Notas |
|---------------|--------|---------------|-------|
| Check-in < 500ms | ⏳ | Não medido | Precisa testes de performance |
| Jobs idempotentes | ✅ | `generate-invoices`, `mark-overdue-invoices` | Implementado |

**Pendências:**
- [ ] Testes de performance
- [ ] Otimização de queries
- [ ] Índices adicionais (se necessário)

---

### 3.4 Escalabilidade ✅ **100% Completo**

| Requisito PRD | Status | Implementação | Notas |
|---------------|--------|---------------|-------|
| Arquitetura preparada | ✅ | Monorepo + Supabase | Preparado para expansão |
| Aulas avulsas (V2) | ✅ | Schema flexível | Preparado |
| Seminários (V2) | ✅ | Schema flexível | Preparado |
| Produtos físicos (V2) | ✅ | Schema flexível | Preparado |

**Status:** ✅ **Arquitetura preparada**

---

## 4. Progresso por Módulo

### 4.1 Infraestrutura ✅ **100%**

- ✅ Monorepo (pnpm + workspaces)
- ✅ TypeScript em todos os pacotes
- ✅ Configurações compartilhadas
- ✅ Banco de dados (migrations completas)
- ✅ Supabase configurado (Cloud + Local)
- ✅ Packages compartilhados (`@gonjiu/ui`, `@gonjiu/types`, etc.)

---

### 4.2 API Backend 🟡 **40%**

**Rotas Implementadas:**
- ✅ `/health` - Health check
- ✅ `/auth/*` - Autenticação completa (OTP)
- ✅ `/check-ins/*` - Check-in (create, list, validate)
- ✅ `/invoices/*` - Faturas (list, get, update)

**Rotas Pendentes:**
- ❌ `/classes/*` - CRUD de aulas
- ❌ `/class-occurrences/*` - Ocorrências semanais
- ❌ `/products/*` - CRUD de produtos
- ❌ `/prices/*` - CRUD de preços
- ❌ `/subscriptions/*` - CRUD de assinaturas
- ❌ `/profiles/*` - CRUD de perfis (admin)
- ❌ `/progress/*` - Dados de progresso/graduação
- ❌ `/guardians/*` - Rotas específicas de guardians

---

### 4.3 Mobile Frontend 🟡 **50%**

**Telas Implementadas (Student) - COM DADOS MOCKADOS:**
- ✅ `/login` - Tela de email
- ✅ `/login-otp` - Tela de OTP
- ✅ `/user-not-found` - Tela de email não encontrado
- ✅ `/(student)/home` - Home aluno completa
  - ✅ Estatísticas rápidas (check-ins, frequência, aulas)
  - ✅ Notificações/alertas (assinatura vencida, etc)
  - ✅ Próxima aula com check-in
  - ✅ Ações rápidas (Faturas, Aulas, Progresso, Check-ins)
  - ✅ Aulas da semana
- ✅ `/(student)/classes` - Lista de aulas com navegação temporal
- ✅ `/(student)/invoices` - Lista de faturas com filtros
- ✅ `/(student)/invoices/[id]` - Detalhes da fatura com PIX
- ✅ `/(student)/progress` - Progresso/graduação completo
- ✅ `/(student)/check-ins` - Histórico de check-ins
- ✅ `/(student)/profile/edit` - Editar perfil

**Componentes UI Criados:**
- ✅ `Card` - Componente genérico para cards
- ✅ `Badge` - Para status e labels
- ✅ `EmptyState` - Para estados vazios
- ✅ `StatCard` - Para estatísticas

**Telas Pendentes (Aluno):**
- ❌ `/(student)/classes/[id]` - Detalhes da aula
- ❌ Integração com dados reais da API (substituir mocks) - **BLOQUEADOR**
- ❌ QR Code PIX funcional (placeholder criado)
- ❌ Melhorias de UX (loading states, error handling, pull-to-refresh)

**Ver documento detalhado:** `STUDENT_FRONTEND_GAPS.md`

**Telas Pendentes (Admin):**
- ❌ `/(admin)/students` - CRUD de alunos
- ❌ `/(admin)/classes` - CRUD de aulas
- ❌ `/(admin)/products` - CRUD de produtos/preços
- ❌ `/(admin)/subscriptions` - Gerenciar assinaturas
- ❌ `/(admin)/invoices` - Gerenciar faturas

**Telas Pendentes (Guardian):**
- ❌ `/(guardian)/select-student` - Selecionar aluno
- ❌ `/(guardian)/home` - Home do guardian

---

### 4.4 Worker/Jobs 🟡 **50%**

**Jobs Implementados:**
- ✅ `generate-invoices` - Gera faturas automaticamente
- ✅ `mark-overdue-invoices` - Marca faturas vencidas
- ✅ `ping` - Job de exemplo/teste

**Jobs Pendentes:**
- ❌ `create-class-occurrences` - Cria ocorrências semanais de aulas
- ❌ `cleanup-old-data` - Limpeza de dados antigos (opcional)

---

## 5. Próximos Passos Prioritários

### 🔴 **Fase 1: Core Features (2-3 semanas)**

#### Semana 1-2: Aulas e Check-in
1. **Rotas API de Aulas**
   - [ ] `apps/api/src/routes/classes.ts` - CRUD de aulas
   - [ ] `apps/api/src/routes/class-occurrences.ts` - Listar ocorrências
   - [ ] Job para criar `class_occurrences` semanalmente

2. **Tela Mobile de Check-in**
   - [ ] `apps/mobile/app/(student)/check-in.tsx` - Tela de check-in
   - [ ] Integrar na home do aluno
   - [ ] Listar aulas disponíveis

3. **Tela Mobile de Aulas**
   - [ ] `apps/mobile/app/(student)/classes.tsx` - Lista de aulas da semana

#### Semana 2-3: Produtos e Assinaturas
4. **Rotas API de Produtos/Preços/Assinaturas**
   - [ ] `apps/api/src/routes/products.ts`
   - [ ] `apps/api/src/routes/prices.ts`
   - [ ] `apps/api/src/routes/subscriptions.ts`

5. **Telas Admin**
   - [ ] `apps/mobile/app/(admin)/students.tsx` - CRUD de alunos
   - [ ] `apps/mobile/app/(admin)/products.tsx` - CRUD de produtos/preços
   - [ ] `apps/mobile/app/(admin)/subscriptions.tsx` - Criar assinaturas

---

### 🟡 **Fase 2: Features Secundárias (1-2 semanas)**

#### Semana 3-4: Faturas e Progresso
6. **Telas Mobile de Faturas**
   - [ ] `apps/mobile/app/(student)/invoices.tsx` - Lista de faturas
   - [ ] `apps/mobile/app/(admin)/invoices.tsx` - Gerenciar faturas
   - [ ] Copiar chave Pix

7. **Tela Mobile de Progresso**
   - [ ] `apps/api/src/routes/progress.ts` - Endpoint de progresso
   - [ ] `apps/mobile/app/(student)/progress.tsx` - Tela de progresso

---

### 🟢 **Fase 3: Features Guardian (1 semana)**

#### Semana 4-5: Guardian Features
8. **Telas Guardian**
   - [ ] `apps/mobile/app/(guardian)/select-student.tsx` - Selecionar aluno
   - [ ] `apps/mobile/app/(guardian)/home.tsx` - Home do guardian
   - [ ] Validações de acesso guardian → aluno

---

### 🔵 **Fase 4: Polimento (1 semana)**

#### Semana 5-6: Testes e Melhorias
9. **Testes**
   - [ ] Testes unitários
   - [ ] Testes de integração
   - [ ] Testes E2E (opcional)

10. **Melhorias P1**
    - [ ] Timeout/retry nas requisições
    - [ ] Rate limiting na API
    - [ ] Mensagens de erro melhoradas
    - [ ] Performance optimization

---

## 6. Bloqueadores e Riscos

### Bloqueadores Atuais
- ❌ Nenhum bloqueador crítico identificado
- ⚠️ Dependência de produtos/assinaturas para check-in funcionar completamente

### Riscos
- ⚠️ **Complexidade de produtos/preços/assinaturas**: Modelo Stripe-like pode ser mais complexo do que esperado
- ⚠️ **Tempo de desenvolvimento**: Estimativas podem estar otimistas
- ⚠️ **Testes em produção**: Necessário validar com escola real

---

## 7. Métricas de Progresso

### Por Requisito Funcional (PRD)
- **Autenticação**: 90% ✅
- **Gestão de Aulas**: 0% ❌
- **Check-in**: 70% 🟡
- **Progresso**: 30% 🟡
- **Produtos/Preços/Assinaturas**: 20% 🔴
- **Faturas**: 60% 🟡
- **Cobrança Automática**: 100% ✅
- **Guardian**: 0% ❌

### Por Módulo Técnico
- **Infraestrutura**: 100% ✅
- **API Backend**: 40% 🟡
- **Mobile Frontend**: 20% 🔴
- **Worker/Jobs**: 50% 🟡
- **Segurança**: 90% ✅

---

## 8. Critério de MVP Pronto

Segundo o PRD, o MVP está pronto quando:

- [ ] Uma escola real opera por 30 dias
- [ ] Pais conseguem acompanhar e pagar
- [ ] Check-in é bloqueado corretamente
- [ ] Nenhuma cobrança depende de controle externo

**Status Atual:** 🔴 **Não pronto** - Faltam features core

**Estimativa:** 4-6 semanas para atingir critério

---

## 9. Próxima Ação Imediata

### Recomendação: Implementar Rotas API de Aulas

**Justificativa:**
- É pré-requisito para check-in funcionar completamente
- É core feature do MVP
- Tem dependências mínimas

**Tarefas:**
1. Criar `apps/api/src/routes/classes.ts`
2. Criar `apps/api/src/routes/class-occurrences.ts`
3. Implementar job para criar `class_occurrences` semanalmente
4. Testar endpoints

**Tempo Estimado:** 1-2 dias

---

**Documento criado:** Janeiro 2025  
**Próxima revisão:** Após completar Fase 1

