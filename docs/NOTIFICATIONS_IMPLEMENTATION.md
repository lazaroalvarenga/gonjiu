# 🔔 Sistema de Notificações - Implementação Completa

**Data:** Janeiro 2025  
**Status:** ✅ **Implementado**

---

## 📋 O que foi implementado

### 1. Notificações Push (Mobile)

#### Hook `useNotifications`
**Arquivo:** `apps/mobile/hooks/useNotifications.tsx`

**Funcionalidades:**
- ✅ Registro automático de push token
- ✅ Solicitação de permissões
- ✅ Listener de notificações recebidas
- ✅ Listener de toque em notificações
- ✅ Funções auxiliares:
  - `scheduleLocalNotification()` - Agendar notificação local
  - `cancelNotification()` - Cancelar notificação
  - `getBadgeCount()` / `setBadgeCount()` - Gerenciar badge

**Integração:**
- ✅ Inicializado no `_layout.tsx` root
- ✅ Configurado no `app.json` com plugin `expo-notifications`

#### Configuração
- ✅ Plugin `expo-notifications` adicionado ao `app.json`
- ✅ Dependência `expo-notifications` adicionada ao `package.json`

---

### 2. Serviço de Email (Backend)

#### Templates Criados
**Arquivo:** `apps/api/src/services/email.ts`

**Templates implementados:**
- ✅ `sendInvoiceReminderEmail()` - Lembrete de fatura (vencendo/vencida)
- ✅ `sendClassReminderEmail()` - Lembrete de aula
- ✅ `sendGraduationNotificationEmail()` - Notificação de graduação

**Características:**
- ✅ HTML responsivo
- ✅ Versão texto alternativo
- ✅ Personalização por tipo (vencida vs vencendo)
- ✅ Suporte para guardians (notificações sobre filhos)

---

### 3. Endpoints de Notificações (API)

#### Rotas Criadas
**Arquivo:** `apps/api/src/routes/notifications.ts`

**Endpoints:**
- ✅ `POST /notifications/register-token` - Registrar push token
- ✅ `GET /notifications/preferences` - Obter preferências
- ✅ `PATCH /notifications/preferences` - Atualizar preferências
- ✅ `POST /notifications/send` - Enviar notificação (admin/system)
- ✅ `POST /notifications/send-invoice-reminder` - Enviar lembrete de fatura (interno)
- ✅ `POST /notifications/send-class-reminder` - Enviar lembrete de aula (interno)
- ✅ `POST /notifications/send-graduation-notification` - Enviar notificação de graduação (interno)

---

### 4. Job de Lembretes Automáticos (Worker)

#### Job `send-reminders`
**Arquivo:** `apps/worker/src/jobs/send-reminders.ts`

**Funcionalidades:**
- ✅ Lembretes de aulas (1 hora antes)
- ✅ Lembretes de faturas (3 dias antes do vencimento)
- ✅ Lembretes de faturas vencidas (1 dia após vencimento)

**Lógica:**
- Busca eventos do dia
- Filtra alunos com assinaturas ativas
- Envia emails via API
- Loga sucessos e erros

**Agendamento:**
- ✅ Adicionado ao GitHub Actions (diário às 8h UTC)

---

## 🚀 Como usar

### Mobile (Push Notifications)

1. **Instalar dependências:**
   ```bash
   cd apps/mobile
   pnpm install
   ```

2. **Configurar Expo Project ID** (se necessário):
   ```env
   EXPO_PUBLIC_PROJECT_ID=your-project-id
   ```

3. **As notificações são inicializadas automaticamente** quando o app inicia

### Backend (Email)

1. **Configurar variáveis de ambiente:**
   ```env
   RESEND_API_KEY=your-resend-api-key
   EMAIL_FROM=noreply@gonjiu.app
   API_URL=http://localhost:3001
   ```

2. **Os emails são enviados automaticamente** pelo job `send-reminders`

### Worker (Jobs)

1. **Configurar variáveis de ambiente:**
   ```env
   SUPABASE_URL=your-supabase-url
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   API_URL=http://localhost:3001
   ```

2. **Executar job manualmente:**
   ```bash
   cd apps/worker
   pnpm test:job send-reminders
   ```

3. **Ou aguardar execução automática** via GitHub Actions (diário às 8h UTC)

---

## 📊 Tipos de Notificações

### 1. Lembretes de Aula
- **Quando:** 1 hora antes da aula
- **Canal:** Email
- **Conteúdo:** Nome da aula, data, horário

### 2. Lembretes de Fatura
- **Quando:** 3 dias antes do vencimento
- **Canal:** Email
- **Conteúdo:** Valor, data de vencimento

### 3. Faturas Vencidas
- **Quando:** 1 dia após vencimento
- **Canal:** Email
- **Conteúdo:** Valor, dias vencidos, alerta visual

### 4. Notificações de Graduação
- **Quando:** Quando aluno é graduado
- **Canal:** Email (aluno e guardians)
- **Conteúdo:** Nova graduação, parabéns

---

## 🔧 Próximos Passos (Opcional)

### Melhorias Futuras

1. **Push Notifications via Expo**
   - Integrar com Expo Push Notification API
   - Enviar push notifications do backend
   - Gerenciar tokens em tabela dedicada

2. **Preferências de Notificação**
   - Armazenar preferências no banco de dados
   - Permitir usuário desativar tipos específicos
   - Tela de configurações no app

3. **Histórico de Notificações**
   - Tabela `notifications` no banco
   - Lista de notificações no app
   - Marcar como lida/não lida

4. **Notificações em Tempo Real**
   - WebSocket para notificações instantâneas
   - Badge de notificações não lidas
   - Sincronização entre dispositivos

---

## 📝 Notas Técnicas

### Push Tokens
- Atualmente apenas logados (não armazenados)
- Em produção, criar tabela `push_tokens` para gerenciamento

### Email Service
- Usa Resend (já configurado)
- Templates HTML responsivos
- Fallback para texto simples

### Job de Lembretes
- Executa diariamente às 8h UTC
- Processa eventos do dia
- Envia emails via API (não diretamente)

---

**Última atualização:** Janeiro 2025

