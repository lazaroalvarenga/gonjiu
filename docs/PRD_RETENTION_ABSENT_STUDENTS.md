# PRD: Sistema de Retenção de Alunos Ausentes

## 📋 Sumário Executivo

Este documento descreve a funcionalidade de **Retenção de Alunos Ausentes**, que permite aos administradores identificar alunos que estão há mais de 14 dias sem participar de aulas e enviar mensagens personalizadas para incentivá-los a retornar. Esta funcionalidade serve como um gatilho proativo de retenção, ajudando a reduzir a evasão de alunos.

**Status**: 🟡 Em Planejamento  
**Prioridade**: Alta  
**Estimativa**: 8-12 horas de desenvolvimento

---

## 🎯 Objetivos

### Objetivos de Negócio
- **Reduzir evasão de alunos**: Intervir proativamente antes que alunos cancelem suas assinaturas
- **Aumentar engajamento**: Reativar alunos que estão distantes da academia
- **Melhorar retenção**: Manter alunos ativos e engajados com a academia
- **Automatizar comunicação**: Facilitar o processo de contato com alunos ausentes

### Objetivos do Usuário (Admin)
- Identificar rapidamente alunos em risco de evasão
- Enviar mensagens personalizadas de forma eficiente
- Acompanhar o histórico de comunicações enviadas
- Ter controle sobre quando e como contatar alunos

---

## 👥 Personas e Casos de Uso

### Persona Principal: Administrador da Academia

**Cenário 1: Identificar e Contatar Alunos Ausentes**
- Admin acessa o dashboard e vê o alerta de alunos ausentes
- Clica em "Convidar para próxima aula"
- Visualiza lista de alunos ausentes com informações relevantes
- Seleciona um ou mais alunos
- Envia mensagem personalizada (por email, inicialmente)
- Recebe confirmação de envio

**Cenário 2: Envio em Massa**
- Admin identifica múltiplos alunos ausentes
- Seleciona todos ou um grupo específico
- Envia mensagem personalizada para todos de uma vez
- Acompanha status de envio

**Cenário 3: Histórico de Comunicações**
- Admin visualiza histórico de mensagens enviadas para um aluno
- Verifica quando foi o último contato
- Evita spam ao aluno (respeitando limites de frequência)

---

## 🔍 Análise da Funcionalidade

### Contexto Atual

**O que já existe:**
1. ✅ API `/reports/absent-students` que retorna alunos ausentes (>14 dias sem check-in)
2. ✅ Serviço de email configurado (Resend) com templates HTML
3. ✅ Função `sendClassReminderEmail` que pode ser adaptada
4. ✅ Componente `AdminDashboardAlerts` que exibe alerta de alunos ausentes
5. ✅ Estrutura de dados completa (profiles, check_ins, subscriptions, classes)

**O que precisa ser implementado:**
1. ❌ Tela/modal para listar alunos ausentes
2. ❌ Funcionalidade de envio de mensagens personalizadas
3. ❌ API endpoint para enviar mensagens de retenção
4. ❌ Template de email específico para retenção
5. ❌ Sistema de histórico de comunicações (opcional na v1)
6. ❌ Busca e filtros na lista de alunos ausentes

### Fluxo Proposto

```
Dashboard → Alerta de Alunos Ausentes → Clicar em "Convidar para próxima aula"
    ↓
Tela/Modal de Retenção
    ↓
Lista de Alunos Ausentes (com filtros e busca)
    ↓
Selecionar aluno(s) → Compor mensagem → Enviar
    ↓
Confirmação de envio → Histórico (futuro)
```

---

## 📐 Especificações Técnicas

### 1. Tela/Modal de Retenção

**Localização**: `apps/mobile/app/(admin)/retention/absent-students.tsx`

**Componentes principais:**
- Header com título "Alunos Ausentes"
- Estatísticas rápidas (total de ausentes, média de dias ausentes)
- Busca por nome/email
- Filtros (todos, 14-30 dias, 30-60 dias, 60+ dias)
- Lista de alunos com:
  - Avatar
  - Nome completo
  - Email
  - Dias desde último check-in
  - Status da assinatura
  - Última comunicação enviada (se houver)
- Botão de ação: "Enviar mensagem"
- Seleção múltipla (checkbox)

**Estados:**
- Loading: Skeleton ou spinner
- Empty: EmptyState quando não há alunos ausentes
- Error: Mensagem de erro com botão de retry

### 2. Modal de Composição de Mensagem

**Componentes:**
- Header com título "Enviar mensagem"
- Lista de destinatários selecionados (com opção de remover)
- Campo de assunto (pré-preenchido, editável)
- Campo de mensagem (textarea, com template padrão)
- Preview do email (opcional)
- Botão "Enviar" (com loading state)
- Botão "Cancelar"

**Template padrão de mensagem:**
```
Olá [Nome],

Notamos que você está há [X] dias sem participar de nossas aulas. 
Sua presença é muito importante para nós!

Temos aulas incríveis acontecendo e adoraríamos te ver de volta.

[Próxima aula: Nome da aula - Data/Hora] (se disponível)

Esperamos te ver em breve!

Equipe [Nome da Academia]
```

### 3. API Endpoint

**Rota**: `POST /retention/send-message`

**Autenticação**: Requer role `admin`

**Request Body:**
```typescript
{
  studentIds: string[]; // Array de IDs dos alunos
  subject: string; // Assunto do email
  message: string; // Corpo da mensagem (HTML ou texto)
  includeNextClass?: boolean; // Incluir info da próxima aula
}
```

**Response:**
```typescript
{
  success: boolean;
  sent: number; // Quantidade de emails enviados com sucesso
  failed: number; // Quantidade de falhas
  errors?: Array<{
    studentId: string;
    email: string;
    error: string;
  }>;
}
```

**Validações:**
- Máximo de 50 alunos por envio (prevenir spam)
- Verificar se aluno tem email válido
- Verificar se aluno ainda está com assinatura ativa
- Rate limiting: máximo 100 emails por admin por dia

### 4. Serviço de Email

**Função**: `sendRetentionEmail` em `apps/api/src/services/email.ts`

**Parâmetros:**
- `email: string`
- `fullName: string`
- `daysSinceLastCheckIn: number`
- `subject: string`
- `message: string`
- `nextClassInfo?: { name: string; date: string; time: string }`

**Template HTML:**
- Design consistente com outros emails do sistema
- Responsivo
- Incluir informações da próxima aula (se disponível)
- Call-to-action para abrir o app

### 5. Busca de Próxima Aula

**Lógica:**
- Buscar `class_occurrences` futuras da empresa
- Ordenar por data/hora
- Retornar a primeira ocorrência futura
- Se não houver, retornar null

**Endpoint auxiliar**: `GET /class-occurrences/next?companyId=xxx`

---

## 🗄️ Estrutura de Dados

### Tabela: `retention_messages` (Futuro - v2)

Para rastrear histórico de comunicações:

```sql
CREATE TABLE retention_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sent_by UUID NOT NULL REFERENCES profiles(id),
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  delivery_status TEXT CHECK (delivery_status IN ('sent', 'delivered', 'failed', 'bounced')),
  delivery_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_retention_messages_company_id ON retention_messages(company_id);
CREATE INDEX idx_retention_messages_student_id ON retention_messages(student_id);
CREATE INDEX idx_retention_messages_sent_at ON retention_messages(sent_at);
```

**Nota**: Esta tabela será implementada na v2. Na v1, apenas enviamos os emails sem persistir histórico.

---

## 🎨 Design e UX

### Princípios de Design
- **Simplicidade**: Interface limpa e direta
- **Eficiência**: Permitir ações rápidas (seleção múltipla, templates)
- **Feedback**: Confirmações claras de envio
- **Prevenção de erros**: Validações antes de enviar

### Componentes UI Necessários
- Lista de alunos com seleção múltipla
- Modal de composição de mensagem
- Input de texto multi-linha
- Badge de status (dias ausentes)
- Loading states
- Empty states
- Error states

### Fluxo Visual

```
┌─────────────────────────────────────┐
│  Dashboard                          │
│  ┌───────────────────────────────┐  │
│  │ ⚠️ Alunos Ausentes            │  │
│  │ 5 alunos em risco             │  │
│  │ [Convidar para próxima aula]  │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Tela de Retenção                   │
│  ┌───────────────────────────────┐  │
│  │ 🔍 Buscar...                  │  │
│  │ [Todos] [14-30d] [30-60d]    │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ ☑ João Silva                  │  │
│  │    joao@email.com             │  │
│  │    🕐 18 dias ausente         │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ ☑ Maria Santos                │  │
│  │    maria@email.com            │  │
│  │    🕐 25 dias ausente         │  │
│  └───────────────────────────────┘  │
│  [Enviar mensagem (2)]              │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Modal: Enviar Mensagem             │
│  ┌───────────────────────────────┐  │
│  │ Para: João, Maria (2)         │  │
│  │ Assunto: [Convite para aula]  │  │
│  │                               │  │
│  │ Mensagem:                     │  │
│  │ ┌─────────────────────────┐   │  │
│  │ │ Olá [Nome],            │   │  │
│  │ │ ...                     │   │  │
│  │ └─────────────────────────┘   │  │
│  │                               │  │
│  │ ☑ Incluir próxima aula        │  │
│  │                               │  │
│  │ [Cancelar] [Enviar]           │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

---

## 📱 Implementação

### Fase 1: Backend (API)

**Arquivos a criar/modificar:**

1. `apps/api/src/routes/retention.ts` (novo)
   - `POST /retention/send-message`
   - Validações e rate limiting
   - Integração com serviço de email

2. `apps/api/src/services/email.ts` (modificar)
   - Adicionar função `sendRetentionEmail`
   - Template HTML para retenção

3. `apps/api/src/routes/class-occurrences.ts` (modificar ou criar)
   - `GET /class-occurrences/next` - Buscar próxima aula

**Dependências:**
- Resend API já configurado ✅
- Autenticação e autorização ✅

### Fase 2: Frontend (Mobile)

**Arquivos a criar:**

1. `apps/mobile/app/(admin)/retention/absent-students.tsx` (novo)
   - Tela principal de listagem
   - Integração com hook `useAbsentStudents`
   - Busca e filtros

2. `apps/mobile/components/RetentionMessageModal.tsx` (novo)
   - Modal de composição
   - Preview de mensagem
   - Envio de mensagem

3. `apps/mobile/hooks/useSendRetentionMessage.tsx` (novo)
   - Hook para enviar mensagens
   - Gerenciamento de estado (loading, error, success)

4. `apps/mobile/hooks/useNextClassOccurrence.tsx` (novo)
   - Hook para buscar próxima aula

**Arquivos a modificar:**

1. `apps/mobile/components/AdminDashboardAlerts.tsx`
   - Atualizar link para nova tela de retenção

2. `apps/mobile/app/(admin)/_layout.tsx`
   - Adicionar rota de retenção

### Fase 3: Testes

**Testes unitários:**
- Validação de dados de entrada
- Formatação de mensagens
- Cálculo de dias ausentes

**Testes de integração:**
- Envio de email via API
- Busca de alunos ausentes
- Rate limiting

**Testes E2E:**
- Fluxo completo: Dashboard → Lista → Envio → Confirmação

---

## 🚀 Roadmap e Evoluções Futuras

### v1.0 (MVP - Atual)
- ✅ Listagem de alunos ausentes
- ✅ Envio de mensagens por email
- ✅ Templates de mensagem
- ✅ Seleção múltipla

### v2.0 (Futuro)
- 📅 Histórico de comunicações
- 📊 Métricas de retenção (taxa de retorno após mensagem)
- 🔔 Notificações push (além de email)
- 📱 Integração com WhatsApp (via API)
- 🎯 Segmentação avançada (por graduação, plano, etc.)
- 🤖 Mensagens automáticas (agendadas)
- 📈 Dashboard de retenção

### v3.0 (Futuro)
- 🤖 IA para personalização de mensagens
- 📧 A/B testing de templates
- 🔄 Workflows automatizados (ex: enviar após X dias)
- 📊 Analytics avançados

---

## ⚠️ Riscos e Mitigações

### Riscos Técnicos

**Risco 1: Rate Limiting do Resend**
- **Mitigação**: Implementar rate limiting próprio (100 emails/dia/admin)
- **Mitigação**: Queue system para envios em massa (futuro)

**Risco 2: Emails marcados como spam**
- **Mitigação**: Usar templates profissionais e consistentes
- **Mitigação**: Permitir unsubscribe (futuro)
- **Mitigação**: Respeitar limites de frequência

**Risco 3: Performance com muitos alunos**
- **Mitigação**: Paginação na lista
- **Mitigação**: Lazy loading
- **Mitigação**: Índices no banco de dados

### Riscos de Negócio

**Risco 1: Spam excessivo**
- **Mitigação**: Limites de envio por admin
- **Mitigação**: Histórico para evitar envios repetidos (v2)
- **Mitigação**: Opção de desabilitar comunicações (futuro)

**Risco 2: Mensagens genéricas**
- **Mitigação**: Templates personalizáveis
- **Mitigação**: Incluir informações relevantes (próxima aula, dias ausentes)

---

## 📊 Métricas de Sucesso

### KPIs Principais
- **Taxa de retorno**: % de alunos que retornam após receber mensagem
- **Tempo médio de retorno**: Dias entre mensagem e primeiro check-in
- **Taxa de abertura**: % de emails abertos (via Resend analytics)
- **Taxa de cliques**: % de cliques em links do email

### Métricas Operacionais
- **Tempo médio de envio**: Performance da API
- **Taxa de erro**: % de falhas no envio
- **Uso da funcionalidade**: Quantos admins usam regularmente

---

## 🔒 Segurança e Privacidade

### Considerações de Segurança
- ✅ Autenticação obrigatória (admin apenas)
- ✅ Validação de dados de entrada
- ✅ Rate limiting para prevenir abuso
- ✅ Logs de ações (auditoria)

### Considerações de Privacidade
- ✅ Consentimento implícito (aluno está cadastrado)
- ✅ Opção de opt-out (futuro)
- ✅ Dados pessoais protegidos (email, nome)
- ✅ Conformidade com LGPD (futuro: termos de uso)

---

## 📝 Checklist de Implementação

### Backend
- [ ] Criar rota `POST /retention/send-message`
- [ ] Implementar função `sendRetentionEmail` no serviço de email
- [ ] Criar template HTML de retenção
- [ ] Implementar validações e rate limiting
- [ ] Criar endpoint para próxima aula
- [ ] Testes unitários
- [ ] Testes de integração

### Frontend
- [ ] Criar tela `retention/absent-students.tsx`
- [ ] Criar componente `RetentionMessageModal`
- [ ] Criar hook `useSendRetentionMessage`
- [ ] Criar hook `useNextClassOccurrence`
- [ ] Implementar busca e filtros
- [ ] Implementar seleção múltipla
- [ ] Atualizar `AdminDashboardAlerts` com novo link
- [ ] Adicionar rota no layout
- [ ] Testes de componentes

### Documentação
- [ ] Atualizar README da API
- [ ] Documentar endpoints
- [ ] Guia de uso para admins (futuro)

---

## 🎓 Referências

- [Resend API Documentation](https://resend.com/docs)
- [Base Web Design System](https://baseweb.design/) (para UI)
- Templates de email de retenção de outras plataformas (Stripe, Notion, etc.)

---

## 📞 Contatos e Aprovações

**Product Owner**: [Nome]  
**Tech Lead**: [Nome]  
**Designer**: [Nome]  
**Data de Criação**: 2024-01-XX  
**Última Atualização**: 2024-01-XX

---

**Status do Documento**: ✅ Aprovado para implementação

