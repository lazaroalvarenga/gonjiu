# Próximos Passos - Roadmap de Implementação

## 🎯 Prioridade Alta (MVP Core)

### 1. Setup e Configuração Inicial
**Status**: ⏳ Próximo
**Tempo estimado**: 30min

- [ ] Instalar dependências: `pnpm install`
- [ ] Iniciar Supabase local: `cd supabase && supabase start`
- [ ] Aplicar migrations: `supabase db reset`
- [ ] Gerar tipos TypeScript: `supabase gen types typescript --local > packages/supabase/src/database.types.ts`
- [ ] Criar usuário admin via Supabase Studio (http://localhost:54323)
- [ ] Criar perfil admin na tabela `profiles` manualmente
- [ ] Configurar variáveis de ambiente em todos os apps

**Comandos:**
```bash
# Setup completo
pnpm install
cd supabase && supabase start
supabase db reset
supabase gen types typescript --local > ../packages/supabase/src/database.types.ts

# Depois, criar usuário via Supabase Studio e inserir profile
```

---

### 2. Autenticação Mobile
**Status**: ⏳ Próximo
**Tempo estimado**: 2-3h
**Dependências**: Setup inicial completo

**Tarefas:**
- [ ] Instalar `@supabase/supabase-js` no mobile (se necessário)
- [ ] Criar hook `useAuth()` para gerenciar sessão
- [ ] Implementar tela de login funcional
- [ ] Integrar com Supabase Auth
- [ ] Proteger rotas com autenticação
- [ ] Implementar logout
- [ ] Persistir sessão

**Arquivos a criar/modificar:**
- `apps/mobile/hooks/useAuth.ts`
- `apps/mobile/app/login.tsx` (implementar)
- `apps/mobile/app/_layout.tsx` (adicionar proteção de rotas)

**Referências:**
- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Expo Router Auth](https://docs.expo.dev/router/advanced/authentication/)

---

### 3. Tela Home do Aluno
**Status**: ⏳ Pendente
**Tempo estimado**: 3-4h
**Dependências**: Autenticação mobile

**Tarefas:**
- [ ] Listar aulas da semana
- [ ] Mostrar próximas aulas
- [ ] Botão de check-in (com validação)
- [ ] Status da assinatura (ativo/inadimplente)
- [ ] Link para faturas
- [ ] Link para progresso

**Arquivos:**
- `apps/mobile/app/(student)/home.tsx` (implementar)
- `apps/api/src/routes/classes.ts` (criar)
- `apps/api/src/routes/subscriptions.ts` (criar)

**Funcionalidades:**
- Listar `class_occurrences` da semana
- Validar se pode fazer check-in
- Mostrar status da subscription

---

### 4. Sistema de Check-in
**Status**: ⏳ Pendente
**Tempo estimado**: 2-3h
**Dependências**: Tela home do aluno

**Tarefas:**
- [ ] Tela de check-in (modal ou tela dedicada)
- [ ] Validação de subscription antes de check-in
- [ ] Feedback visual (sucesso/erro)
- [ ] Integração com API `/check-ins`
- [ ] Prevenir check-in duplicado

**Arquivos:**
- `apps/mobile/app/(student)/check-in.tsx` (criar)
- `apps/mobile/components/CheckInButton.tsx` (criar)

**Validações:**
- Subscription ativa ou past_due dentro de 7 dias
- Não ter check-in na mesma class_occurrence

---

### 5. Tela de Faturas
**Status**: ⏳ Pendente
**Tempo estimado**: 2-3h
**Dependências**: Autenticação mobile

**Tarefas:**
- [ ] Listar faturas do aluno
- [ ] Mostrar status (open, paid, overdue)
- [ ] Botão para copiar chave Pix
- [ ] Filtros (todas, pendentes, pagas)
- [ ] Integração com API `/invoices`

**Arquivos:**
- `apps/mobile/app/(student)/invoices.tsx` (criar)
- `apps/mobile/components/InvoiceCard.tsx` (criar)

---

### 6. Tela de Progresso
**Status**: ⏳ Pendente
**Tempo estimado**: 2-3h
**Dependências**: Autenticação mobile

**Tarefas:**
- [ ] Mostrar graduação atual
- [ ] Histórico de graduações
- [ ] Histórico de presenças (check-ins)
- [ ] Gráfico/estatísticas de presença
- [ ] Integração com API (criar rotas se necessário)

**Arquivos:**
- `apps/mobile/app/(student)/progress.tsx` (criar)
- `apps/api/src/routes/progress.ts` (criar)

---

## 🎯 Prioridade Média (Admin Features)

### 7. Dashboard Admin
**Status**: ⏳ Pendente
**Tempo estimado**: 4-5h
**Dependências**: Autenticação mobile

**Tarefas:**
- [ ] Visão geral (alunos, faturas pendentes, presenças hoje)
- [ ] Cards com métricas principais
- [ ] Lista de alunos
- [ ] Lista de faturas pendentes
- [ ] Ações rápidas (quitar fatura, criar aluno)

**Arquivos:**
- `apps/mobile/app/(admin)/dashboard.tsx` (implementar)
- `apps/api/src/routes/admin/stats.ts` (criar)

---

### 8. CRUD de Alunos (Admin)
**Status**: ⏳ Pendente
**Tempo estimado**: 4-5h
**Dependências**: Dashboard admin

**Tarefas:**
- [ ] Listar alunos
- [ ] Criar aluno (com assinatura)
- [ ] Editar aluno
- [ ] Vincular guardian
- [ ] Ver detalhes do aluno
- [ ] Integração com API (criar rotas)

**Arquivos:**
- `apps/mobile/app/(admin)/students.tsx` (criar)
- `apps/mobile/app/(admin)/students/[id].tsx` (criar)
- `apps/api/src/routes/profiles.ts` (criar)

---

### 9. CRUD de Planos e Preços (Admin)
**Status**: ⏳ Pendente
**Tempo estimado**: 3-4h
**Dependências**: Dashboard admin

**Tarefas:**
- [ ] Listar produtos e preços
- [ ] Criar produto
- [ ] Criar preço
- [ ] Editar/desativar produtos
- [ ] Integração com API (criar rotas)

**Arquivos:**
- `apps/mobile/app/(admin)/products.tsx` (criar)
- `apps/api/src/routes/products.ts` (criar)
- `apps/api/src/routes/prices.ts` (criar)

---

### 10. CRUD de Aulas (Admin)
**Status**: ⏳ Pendente
**Tempo estimado**: 3-4h
**Dependências**: Dashboard admin

**Tarefas:**
- [ ] Listar aulas
- [ ] Criar aula
- [ ] Editar aula
- [ ] Gerar class_occurrences (semanal)
- [ ] Integração com API (criar rotas)

**Arquivos:**
- `apps/mobile/app/(admin)/classes.tsx` (criar)
- `apps/api/src/routes/classes.ts` (criar)
- `apps/worker/src/jobs/generate-class-occurrences.ts` (criar)

---

### 11. Gerenciar Faturas (Admin)
**Status**: ⏳ Pendente
**Tempo estimado**: 2-3h
**Dependências**: Dashboard admin

**Tarefas:**
- [ ] Listar todas as faturas
- [ ] Filtrar por status
- [ ] Quitar fatura
- [ ] Ver detalhes da fatura
- [ ] Integração com API `/invoices` (já existe)

**Arquivos:**
- `apps/mobile/app/(admin)/invoices.tsx` (criar)

---

## 🎯 Prioridade Baixa (Guardian Features)

### 12. Seleção de Aluno (Guardian)
**Status**: ⏳ Pendente
**Tempo estimado**: 2h
**Dependências**: Autenticação mobile

**Tarefas:**
- [ ] Tela de seleção de aluno
- [ ] Listar alunos vinculados
- [ ] Persistir seleção (context/state)
- [ ] Mostrar seleção atual no header

**Arquivos:**
- `apps/mobile/app/(guardian)/select-student.tsx` (criar)
- `apps/mobile/contexts/SelectedStudentContext.tsx` (criar)

---

### 13. Visualização Guardian
**Status**: ⏳ Pendente
**Tempo estimado**: 3-4h
**Dependências**: Seleção de aluno

**Tarefas:**
- [ ] Reutilizar telas do aluno (read-only)
- [ ] Adicionar confirmação de pagamento
- [ ] Bloquear ações (check-in, etc)
- [ ] Mostrar indicador "modo guardian"

**Arquivos:**
- Adaptar telas existentes para suportar modo guardian

---

## 🔧 Melhorias e Otimizações

### 14. Jobs Adicionais
**Status**: ⏳ Pendente
**Tempo estimado**: 2-3h

- [ ] Job para gerar `class_occurrences` semanalmente
- [ ] Job para limpeza de dados antigos (opcional)

**Arquivos:**
- `apps/worker/src/jobs/generate-class-occurrences.ts` (criar)

### 15. Otimização de Performance (Pós-MVP)
**Status**: ⏳ Futuro
**Tempo estimado**: 4-6h

- [ ] Migrar API para Connection String (PostgreSQL direto)
- [ ] Migrar Worker para Connection String
- [ ] Manter Mobile com Data API (precisa RLS)

**Por quê:**
- Performance 10-50x melhor para operações em lote
- Menos requests na API do Supabase
- Mais flexibilidade para queries complexas

**Veja:** [docs/PERFORMANCE_OPTIMIZATION.md](./PERFORMANCE_OPTIMIZATION.md)

---

### 15. Rotas API Faltantes
**Status**: ⏳ Pendente
**Tempo estimado**: 4-5h

- [ ] `/classes` - CRUD de aulas
- [ ] `/class-occurrences` - Gerenciar ocorrências
- [ ] `/profiles` - CRUD de perfis (admin)
- [ ] `/subscriptions` - Gerenciar assinaturas
- [ ] `/products` - CRUD de produtos
- [ ] `/prices` - CRUD de preços
- [ ] `/progress` - Dados de progresso

---

### 16. Testes
**Status**: ⏳ Pendente
**Tempo estimado**: 8-10h

- [ ] Configurar ambiente de testes
- [ ] Testes unitários (packages)
- [ ] Testes de integração (API)
- [ ] Testes E2E (mobile - opcional)

---

## 📋 Ordem Recomendada de Implementação

### Fase 1: Fundação (Semana 1)
1. ✅ Setup e Configuração Inicial
2. ✅ Autenticação Mobile
3. ✅ Tela Home do Aluno

### Fase 2: Core Features (Semana 2)
4. ✅ Sistema de Check-in
5. ✅ Tela de Faturas
6. ✅ Tela de Progresso

### Fase 3: Admin (Semana 3)
7. ✅ Dashboard Admin
8. ✅ CRUD de Alunos
9. ✅ CRUD de Planos e Preços
10. ✅ CRUD de Aulas
11. ✅ Gerenciar Faturas

### Fase 4: Guardian (Semana 4)
12. ✅ Seleção de Aluno
13. ✅ Visualização Guardian

### Fase 5: Polimento (Semana 5)
14. ✅ Jobs Adicionais
15. ✅ Rotas API Faltantes
16. ✅ Testes

---

## 🚀 Quick Start - Próximo Passo Imediato

```bash
# 1. Setup inicial
pnpm install
cd supabase && supabase start
supabase db reset
supabase gen types typescript --local > ../packages/supabase/src/database.types.ts

# 2. Criar usuário admin via Supabase Studio
# Acesse http://localhost:54323
# Crie um usuário em Authentication > Users
# Copie o UUID do usuário

# 3. Criar perfil admin
# No SQL Editor do Supabase Studio, execute:
# INSERT INTO profiles (id, company_id, role, full_name, email)
# VALUES (
#   '<uuid-do-usuario>',
#   '00000000-0000-0000-0000-000000000001',
#   'admin',
#   'Admin Teste',
#   'admin@test.com'
# );

# 4. Configurar variáveis de ambiente
# apps/mobile/.env.local
# apps/api/.env.local
# apps/worker/.env.local

# 5. Testar API
pnpm dev:api
# Teste: curl http://localhost:3001/health

# 6. Começar desenvolvimento mobile
pnpm dev:mobile
```

---

## 📚 Recursos Úteis

- [PRD MVP](./prd-gonjiu-mvp.md) - Requisitos completos
- [Database Schema](./DATABASE_SCHEMA.md) - Modelo de dados
- [Design System](./DESIGN_SYSTEM.md) - Guia de design
- [Implementation Status](./IMPLEMENTATION_STATUS.md) - Status atual

