# Análise Detalhada: Gaps na API e Banco de Dados para MVP

## Objetivo
Identificar todas as funcionalidades ou limitações que precisam ser resolvidas na API e Supabase (banco/migration) para garantir que o MVP funcione completamente, sem que decisões de UX sejam enviesadas por limitações técnicas.

---

## 🔴 PRIORIDADE ALTA - Bloqueadores do MVP

### 1. **Atribuição de Instrutor a Aulas (Classes)**

**Problema:** A tela `Admin – Class Details` permite selecionar um instrutor, mas o campo `instructor_id` não existe na tabela `classes`.

**Impacto:** 
- Admin não pode atribuir instrutores às aulas
- Professor não pode ver "suas aulas" filtradas
- Dashboard do professor mostra todas as aulas, não apenas as dele

**Solução Necessária:**

#### Migration:
```sql
-- Migration: 20240101000014_add_instructor_to_classes.sql
ALTER TABLE classes
ADD COLUMN instructor_id UUID REFERENCES profiles(id) ON DELETE SET NULL;

CREATE INDEX idx_classes_instructor_id ON classes(instructor_id);

-- RLS Policy: Professors can view classes assigned to them
CREATE POLICY "Professors can view their assigned classes"
  ON classes FOR SELECT
  USING (
    company_id = get_user_company_id() AND
    (instructor_id = auth.uid() OR get_user_role() IN ('admin', 'professor'))
  );
```

#### API Changes:
- `POST /classes` - Adicionar `instructor_id` opcional no payload
- `PATCH /classes/:id` - Permitir atualizar `instructor_id`
- `GET /classes` - Filtrar por `instructor_id` quando role for 'professor'
- `GET /classes/:id` - Retornar `instructor_id` e dados do instrutor (join com profiles)

#### TypeScript Types:
- `CreateClassSchema` - Adicionar `instructor_id?: string`
- `UpdateClassSchema` - Adicionar `instructor_id?: string | null`
- `Class` type - Adicionar `instructor_id?: string | null` e `instructor?: Profile`

---

### 2. **Capacidade de Aulas (Enrollment Capacity)**

**Problema:** A tela `Admin – Class Details` permite definir capacidade, mas o campo `capacity` não existe na tabela `classes`.

**Impacto:**
- Não é possível limitar quantos alunos podem se inscrever em uma aula
- Não há controle de lotação

**Solução Necessária:**

#### Migration:
```sql
-- Migration: 20240101000015_add_capacity_to_classes.sql
ALTER TABLE classes
ADD COLUMN capacity INTEGER CHECK (capacity IS NULL OR capacity > 0);

COMMENT ON COLUMN classes.capacity IS 'Número máximo de alunos permitidos na aula. NULL = sem limite.';
```

#### API Changes:
- `POST /classes` - Adicionar `capacity?: number | null`
- `PATCH /classes/:id` - Permitir atualizar `capacity`
- `GET /classes/:id` - Retornar `capacity` e contagem atual de check-ins

#### TypeScript Types:
- `CreateClassSchema` - Adicionar `capacity?: z.number().int().positive().nullable()`
- `UpdateClassSchema` - Adicionar `capacity?: number | null`
- `Class` type - Adicionar `capacity?: number | null`

---

### 3. **Notas Internas em Faturas (Internal Notes)**

**Problema:** A tela `Admin – Invoice Details` tem funcionalidade de "Adicionar nota interna", mas o campo `internal_note` não existe na tabela `invoices`.

**Impacto:**
- Admin não pode adicionar observações internas sobre pagamentos
- Perda de contexto importante para gestão financeira

**Solução Necessária:**

#### Migration:
```sql
-- Migration: 20240101000016_add_internal_notes_to_invoices.sql
ALTER TABLE invoices
ADD COLUMN internal_note TEXT;

COMMENT ON COLUMN invoices.internal_note IS 'Nota interna visível apenas para admins, não para alunos ou responsáveis.';
```

#### API Changes:
- `PATCH /invoices/:id` - Adicionar `internal_note?: string | null` no `UpdateInvoiceSchema`
- `GET /invoices/:id` - Retornar `internal_note` apenas para admins (filtrar no select)

#### TypeScript Types:
- `UpdateInvoiceSchema` - Adicionar `internal_note?: z.string().nullable()`
- `Invoice` type - Adicionar `internal_note?: string | null` (opcional, apenas para admin)

---

### 4. **Configuração de Notificações da Empresa**

**Problema:** A tela `Admin – Settings` permite configurar preferências de notificação (email, payment notifications), mas não há tabela ou campos para armazenar essas configurações.

**Impacto:**
- Configurações não são salvas
- Não há como controlar notificações por empresa

**Solução Necessária:**

#### Opção A: Adicionar campos na tabela `companies`
```sql
-- Migration: 20240101000017_add_notification_settings_to_companies.sql
ALTER TABLE companies
ADD COLUMN notification_email TEXT,
ADD COLUMN notification_phone TEXT,
ADD COLUMN payment_notifications_enabled BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN email_notifications_enabled BOOLEAN NOT NULL DEFAULT true;

COMMENT ON COLUMN companies.notification_email IS 'Email para receber notificações administrativas';
COMMENT ON COLUMN companies.notification_phone IS 'Telefone/WhatsApp para receber notificações';
COMMENT ON COLUMN companies.payment_notifications_enabled IS 'Se a empresa quer receber notificações de pagamentos';
COMMENT ON COLUMN companies.email_notifications_enabled IS 'Se a empresa quer receber notificações por email';
```

#### Opção B: Criar tabela separada (mais escalável)
```sql
-- Migration: 20240101000017_create_company_settings.sql
CREATE TABLE company_settings (
  company_id UUID PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
  notification_email TEXT,
  notification_phone TEXT,
  payment_notifications_enabled BOOLEAN NOT NULL DEFAULT true,
  email_notifications_enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_company_settings_updated_at 
  BEFORE UPDATE ON company_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

**Recomendação:** Opção A (mais simples para MVP)

#### API Changes:
- `PATCH /companies` - Adicionar campos de notificação no payload
- `GET /companies` - Retornar campos de notificação

#### TypeScript Types:
- `UpdateCompanySchema` - Adicionar campos de notificação
- `Company` type - Adicionar campos de notificação

---

## 🟡 PRIORIDADE MÉDIA - Melhorias Importantes

### 5. **Filtro de Faturas por Aluno (Admin)**

**Problema:** A tela `Admin – Student Details` tem link "Ver faturas", mas não há endpoint para filtrar faturas por `profile_id` no contexto admin.

**Impacto:**
- Admin precisa ver todas as faturas e procurar manualmente
- UX ruim para visualizar faturas de um aluno específico

**Solução Necessária:**

#### API Changes:
- `GET /invoices?profileId=xxx` - Já existe, mas precisa garantir que funciona para admin
- Verificar se o endpoint atual suporta `profileId` quando role é admin

**Status:** Provavelmente já funciona, mas precisa testar e documentar.

---

### 6. **Lista de Alunos com Status Financeiro (Admin)**

**Problema:** A tela `Admin – Students List` mostra status financeiro, mas faz múltiplas chamadas individuais para cada aluno (subscription + invoices).

**Impacto:**
- Performance ruim com muitos alunos
- Múltiplas requisições desnecessárias

**Solução Necessária:**

#### API Changes:
- Criar endpoint `GET /reports/students-with-status` que retorna lista de alunos com:
  - Subscription status
  - Has overdue invoices (boolean)
  - Has pending invoices (boolean)
  - Last payment date

**Alternativa:** Otimizar o hook `useStudents` para fazer batch requests ou usar um endpoint agregado.

---

### 7. **Validação de Check-in com Antecedência (2 dias)**

**Problema:** A lógica de check-in permite confirmação 2 dias antes, mas a validação atual pode não estar clara.

**Impacto:**
- Alunos podem não conseguir confirmar presença com antecedência
- UX inconsistente

**Solução Necessária:**

#### API Changes:
- Revisar `GET /check-ins/validate/:classOccurrenceId`
- Adicionar lógica para permitir check-in até 2 dias antes da aula
- Documentar claramente a regra de negócio

**Status:** Provavelmente já funciona, mas precisa revisar e testar.

---

### 8. **Deletar Check-in (Reverter Presença)**

**Problema:** A tela `Instructor – Attendance Validation` permite reverter presença, mas o endpoint `DELETE /check-ins/:id` pode não ter RLS adequado.

**Impacto:**
- Professores podem não conseguir reverter presenças
- Permissões podem estar incorretas

**Solução Necessária:**

#### API Changes:
- Verificar `DELETE /check-ins/:id` em `apps/api/src/routes/check-ins.ts`
- Garantir que professores podem deletar check-ins de alunos em suas aulas
- Adicionar validação de que o check-in pertence a uma aula do professor

**Status:** Já implementado, mas precisa revisar permissões.

---

## 🟢 PRIORIDADE BAIXA - Nice to Have

### 9. **Logo da Empresa (Company Logo)**

**Problema:** A tabela `companies` tem `logo_url`, mas não há endpoint para upload de logo.

**Impacto:**
- Admin precisa fazer upload manual e colar URL
- UX não é ideal

**Solução Necessária:**

#### API Changes:
- Usar endpoint existente `POST /upload` para upload de logo
- Atualizar `PATCH /companies` para aceitar arquivo de imagem
- Ou criar endpoint específico `POST /companies/logo`

**Status:** Endpoint de upload já existe, só precisa integrar.

---

### 10. **Filtros Avançados em Relatórios**

**Problema:** Endpoints de relatórios (`/reports/overdue-students`, `/reports/absent-students`) não têm filtros de data ou paginação.

**Impacto:**
- Performance pode degradar com muitos dados
- Não é possível filtrar por período

**Solução Necessária:**

#### API Changes:
- Adicionar query params: `?startDate=`, `?endDate=`, `?limit=`, `?offset=`
- Implementar paginação nos relatórios

---

### 11. **Histórico de Alterações (Audit Log)**

**Problema:** Não há como rastrear quem alterou o quê e quando.

**Impacto:**
- Sem auditoria
- Difícil debugar problemas

**Solução Necessária:**

#### Migration:
```sql
-- Migration: 20240101000018_create_audit_log.sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE SET NULL,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_company_id ON audit_logs(company_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_table_record ON audit_logs(table_name, record_id);
```

**Nota:** Para MVP, pode ser adiado. Mas é importante para produção.

---

## 📋 Checklist de Implementação

### Migrations Necessárias:
- [ ] `20240101000014_add_instructor_to_classes.sql` - **ALTA**
- [ ] `20240101000015_add_capacity_to_classes.sql` - **ALTA**
- [ ] `20240101000016_add_internal_notes_to_invoices.sql` - **ALTA**
- [ ] `20240101000017_add_notification_settings_to_companies.sql` - **ALTA**
- [ ] `20240101000018_create_audit_log.sql` - **BAIXA** (opcional para MVP)

### Endpoints da API a Criar/Modificar:

#### Classes:
- [ ] `POST /classes` - Adicionar `instructor_id` e `capacity`
- [ ] `PATCH /classes/:id` - Permitir atualizar `instructor_id` e `capacity`
- [ ] `GET /classes` - Filtrar por `instructor_id` quando role for 'professor'
- [ ] `GET /classes/:id` - Retornar `instructor_id`, `capacity`, e contagem de check-ins

#### Invoices:
- [ ] `PATCH /invoices/:id` - Adicionar `internal_note` (apenas admin)
- [ ] `GET /invoices/:id` - Retornar `internal_note` apenas para admin

#### Companies:
- [ ] `PATCH /companies` - Adicionar campos de notificação
- [ ] `GET /companies` - Retornar campos de notificação

#### Reports:
- [ ] `GET /reports/students-with-status` - Novo endpoint agregado (opcional, mas recomendado)

### TypeScript Types a Atualizar:

- [ ] `CreateClassSchema` - Adicionar `instructor_id?` e `capacity?`
- [ ] `UpdateClassSchema` - Adicionar `instructor_id?` e `capacity?`
- [ ] `Class` type - Adicionar `instructor_id?`, `capacity?`, `instructor?`, `current_enrollment?`
- [ ] `UpdateInvoiceSchema` - Adicionar `internal_note?`
- [ ] `Invoice` type - Adicionar `internal_note?` (opcional, admin only)
- [ ] `UpdateCompanySchema` - Adicionar campos de notificação
- [ ] `Company` type - Adicionar campos de notificação

### RLS Policies a Adicionar:

- [ ] Policy para professores verem apenas suas aulas atribuídas
- [ ] Policy para `internal_note` em invoices (apenas admin pode ver)

---

## 🧪 Testes Necessários

### Testes de API:
- [ ] Criar aula com instrutor
- [ ] Atualizar instrutor de uma aula
- [ ] Professor vê apenas suas aulas
- [ ] Criar aula com capacidade
- [ ] Verificar contagem de check-ins vs capacidade
- [ ] Adicionar nota interna em fatura (admin)
- [ ] Aluno não vê nota interna
- [ ] Atualizar configurações de notificação
- [ ] Filtrar faturas por aluno (admin)

### Testes de Banco:
- [ ] Migration de `instructor_id` aplica corretamente
- [ ] Migration de `capacity` aplica corretamente
- [ ] Migration de `internal_note` aplica corretamente
- [ ] Migration de notificações aplica corretamente
- [ ] RLS policies funcionam corretamente

---

## 📝 Notas Importantes

1. **Backward Compatibility:** Todas as migrations devem ser backward compatible. Campos novos devem ser opcionais (NULL permitido).

2. **RLS Policies:** Sempre adicionar RLS policies para novos campos sensíveis (ex: `internal_note`).

3. **Validação:** Adicionar validações no backend (Zod schemas) para todos os novos campos.

4. **Documentação:** Atualizar documentação da API com novos campos e endpoints.

5. **Testes:** Criar testes para todas as novas funcionalidades antes de merge.

---

## 🚀 Ordem de Implementação Recomendada

1. **Semana 1 - Bloqueadores:**
   - Migration e API para `instructor_id` em classes
   - Migration e API para `capacity` em classes
   - Migration e API para `internal_note` em invoices
   - Migration e API para configurações de notificação

2. **Semana 2 - Melhorias:**
   - Otimizar lista de alunos com status
   - Revisar e testar check-in com antecedência
   - Revisar permissões de deletar check-in

3. **Semana 3 - Polish:**
   - Upload de logo da empresa
   - Filtros em relatórios
   - Testes e documentação

---

## ❓ Questões para Decisão

1. **Capacidade de Aulas:** Deve ser obrigatória ou opcional? (Recomendação: opcional, NULL = sem limite)

2. **Notas Internas:** Devem ser editáveis ou apenas adicionáveis? (Recomendação: editáveis)

3. **Configurações de Notificação:** Devem ser por empresa ou por usuário? (Recomendação: por empresa para MVP)

4. **Audit Log:** Implementar agora ou adiar para pós-MVP? (Recomendação: adiar, mas planejar)

---

## 📚 Referências

- Schema atual: `supabase/migrations/20240101000001_initial_schema.sql`
- API Routes: `apps/api/src/routes/`
- TypeScript Types: `packages/types/src/index.ts`
- RLS Policies: `supabase/migrations/20240101000002_row_level_security.sql`

