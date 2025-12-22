# 🔔 Integração FCM via Expo Push Notifications

**Data:** Janeiro 2025  
**Status:** ✅ **Implementado**

---

## 📋 O que foi implementado

### 1. Serviço de Push Notifications
**Arquivo:** `apps/api/src/services/pushNotifications.ts`

**Funcionalidades:**
- ✅ Integração com Expo Push Notifications API
- ✅ Suporte para múltiplos tokens (múltiplos dispositivos)
- ✅ Expo gerencia FCM automaticamente para Android
- ✅ Expo gerencia APNs automaticamente para iOS
- ✅ Funções auxiliares:
  - `sendPushNotification()` - Enviar para um ou múltiplos tokens
  - `sendPushToUser()` - Enviar para um usuário
  - `sendPushToUsers()` - Enviar para múltiplos usuários

### 2. Tabela de Push Tokens
**Arquivo:** `supabase/migrations/20240101000009_push_tokens.sql`

**Schema:**
- `id` - UUID primary key
- `profile_id` - Referência ao usuário
- `token` - Expo push token (único)
- `device_type` - Tipo de dispositivo (ios, android, web)
- `created_at`, `updated_at`, `last_used_at` - Timestamps

**RLS Policies:**
- ✅ Usuários podem gerenciar apenas seus próprios tokens
- ✅ Políticas de segurança implementadas

### 3. Endpoint de Registro de Token
**Arquivo:** `apps/api/src/routes/notifications.ts`

**Melhorias:**
- ✅ Armazena tokens na tabela `push_tokens`
- ✅ Atualiza `last_used_at` se token já existe
- ✅ Insere novo token se não existe

### 4. Endpoint de Envio de Push
**Arquivo:** `apps/api/src/routes/notifications.ts`

**Funcionalidades:**
- ✅ Busca todos os tokens do usuário
- ✅ Envia push para todos os dispositivos
- ✅ Suporta autenticação normal e service role (para worker)

### 5. Integração no Job de Lembretes
**Arquivo:** `apps/worker/src/jobs/send-reminders.ts`

**Melhorias:**
- ✅ Envia push notifications além de emails
- ✅ Lembretes de aulas (1h antes)
- ✅ Lembretes de faturas (3 dias antes)
- ✅ Faturas vencidas (1 dia após)

---

## 🚀 Como funciona

### Fluxo Completo

1. **Cliente (Mobile)**
   - App solicita permissão de notificações
   - Expo gera push token (FCM para Android, APNs para iOS)
   - Token é enviado para `/notifications/register-token`
   - Token é armazenado no banco de dados

2. **Backend (API)**
   - Recebe requisição para enviar notificação
   - Busca tokens do usuário no banco
   - Envia push via Expo Push Notifications API
   - Expo gerencia FCM/APNs automaticamente

3. **Worker (Jobs)**
   - Executa diariamente às 8h UTC
   - Identifica eventos que precisam de lembretes
   - Chama API para enviar email + push

---

## 🔧 Configuração

### 1. Aplicar Migration

```bash
# No Supabase Dashboard ou via CLI
supabase migration up 20240101000009_push_tokens
```

### 2. Variáveis de Ambiente

Nenhuma variável adicional necessária! Expo Push Notifications API é pública e não requer autenticação.

### 3. Testar

```bash
# Registrar token (via app mobile)
POST /notifications/register-token
{
  "token": "ExponentPushToken[xxxxx]"
}

# Enviar push (via API)
POST /notifications/send
{
  "type": "test",
  "userId": "user-id",
  "title": "Teste",
  "body": "Mensagem de teste",
  "data": { "screen": "/(student)/home" }
}
```

---

## 📱 Expo Push Tokens

### Formato
- Android: `ExponentPushToken[xxxxx]` (usa FCM internamente)
- iOS: `ExponentPushToken[xxxxx]` (usa APNs internamente)

### Vantagens
- ✅ Expo gerencia FCM/APNs automaticamente
- ✅ Não precisa configurar Firebase diretamente
- ✅ Funciona em desenvolvimento e produção
- ✅ Suporte nativo para Android e iOS

---

## 🎯 Próximos Passos (Opcional)

### Melhorias Futuras

1. **Detecção de Device Type**
   - Detectar automaticamente iOS/Android do token
   - Armazenar no campo `device_type`

2. **Badge Management**
   - Atualizar badge count automaticamente
   - Limpar badge quando app abre

3. **Notificações Agendadas**
   - Agendar notificações locais no app
   - Backup para push notifications

4. **Analytics**
   - Rastrear taxa de entrega
   - Rastrear taxa de abertura
   - Métricas de engajamento

---

## 📝 Notas Técnicas

### Expo Push Notifications API
- **URL:** `https://exp.host/--/api/v2/push/send`
- **Método:** POST
- **Autenticação:** Não requerida (pública)
- **Rate Limit:** 100 requests/segundo (suficiente para MVP)

### FCM vs Expo
- **Expo gerencia FCM:** Não precisamos configurar Firebase diretamente
- **Vantagem:** Simplicidade, menos configuração
- **Desvantagem:** Dependência do Expo (aceitável para MVP)

### Tokens Múltiplos
- Um usuário pode ter múltiplos tokens (múltiplos dispositivos)
- Enviamos push para todos os dispositivos
- Tokens expirados são automaticamente removidos pelo Expo

---

**Última atualização:** Janeiro 2025

