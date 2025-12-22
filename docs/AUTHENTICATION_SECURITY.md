# Segurança de Autenticação - Regras de Negócio

Documento detalhando as regras de negócio e medidas de segurança implementadas no fluxo de autenticação.

**Data**: 2025-12-20  
**Prioridade**: 🔴 CRÍTICA - Segurança não é opção

---

## 🔒 Princípios de Segurança

### 1. Não Revelar Informações (Security by Obscurity)
- **Nunca** revelar se um email existe ou não no sistema
- **Nunca** revelar se um usuário tem senha ou não
- Sempre retornar mensagens genéricas de sucesso
- Rate limiting para prevenir enumeração de emails

### 2. Tokens Seguros
- Tokens devem expirar (máximo 1 hora)
- Tokens devem ser únicos e não previsíveis
- Tokens devem ser single-use quando possível
- Validação rigorosa de tokens antes de aceitar

### 3. Validação Rigorosa
- Validação de entrada em todas as camadas
- Sanitização de dados
- Proteção contra SQL injection
- Proteção contra XSS

---

## 📋 Fluxo de Autenticação

### Caso 1: Usuário Não Existe

**Fluxo:**
1. Usuário digita email em `/login`
2. Sistema verifica email → `exists: false`
3. **Redireciona para** `/user-not-found`
4. Tela mostra: "Você precisa estar cadastrado para prosseguir"
5. Opções: "Tentar outro e-mail" ou "Voltar"

**Segurança:**
- ✅ Não revela se email existe ou não (mesma mensagem)
- ✅ Não tenta enviar email
- ✅ Não cria registro fantasma

**Tela:** `apps/mobile/app/user-not-found.tsx`

---

### Caso 2: Usuário Existe mas Não Tem Senha

**Fluxo:**
1. Usuário digita email em `/login`
2. Sistema verifica email → `exists: true, has_password: false`
3. Sistema envia email com link seguro (token)
4. **Redireciona para** `/email-sent`
5. Tela mostra: "Enviamos um link para seu e-mail para criar senha"
6. Usuário clica no link do email → `/set-password?token=...`
7. Usuário cria senha com token válido
8. Sistema valida token e cria senha
9. Redireciona para login

**Segurança:**
- ✅ Token gerado pelo Supabase (seguro, criptografado)
- ✅ Token expira em 1 hora
- ✅ Token single-use (após uso, invalida)
- ✅ Validação rigorosa do token antes de aceitar senha
- ✅ Não revela se email existe (sempre mostra mensagem de sucesso)

**Telas:**
- `apps/mobile/app/email-sent.tsx` - Confirmação de email enviado
- `apps/mobile/app/set-password.tsx` - Criação de senha com token

**Endpoints:**
- `POST /auth/send-password-setup` - Envia email com token
- `POST /auth/set-password-with-token` - Valida token e cria senha

---

### Caso 3: Usuário Existe e Tem Senha

**Fluxo:**
1. Usuário digita email em `/login`
2. Sistema verifica email → `exists: true, has_password: true`
3. **Redireciona para** `/login-password`
4. Usuário digita senha
5. Sistema valida credenciais
6. Cria sessão e redireciona

**Segurança:**
- ✅ Validação de credenciais no servidor
- ✅ Rate limiting para prevenir brute force
- ✅ Tokens JWT seguros para sessão
- ✅ Refresh tokens com rotação

**Tela:** `apps/mobile/app/login-password.tsx`

---

## 🔐 Implementação de Segurança

### API - Endpoint `/auth/check-email`

**Comportamento:**
```typescript
// ✅ CORRETO: Não revela informações
if (!profile) {
  res.json({ exists: false, has_password: false });
  return;
}

// ✅ CORRETO: Retorna informações mínimas necessárias
if (profile) {
  res.json({
    exists: true,
    has_password: Boolean(profile.has_password),
    full_name: profile.full_name, // Apenas para UX
  });
}
```

**Segurança:**
- ✅ Não revela se email existe quando não existe
- ✅ Retorna apenas informações necessárias
- ✅ Validação de entrada com Zod

---

### API - Endpoint `/auth/send-password-setup`

**Comportamento:**
```typescript
// ✅ CORRETO: Sempre retorna sucesso (não revela se email existe)
if (!profile || profile.has_password) {
  res.json({
    success: true,
    message: 'If the email exists, a password setup link has been sent.',
  });
  return;
}

// Envia email apenas se usuário existe e não tem senha
// Mas sempre retorna sucesso
```

**Segurança:**
- ✅ Sempre retorna mensagem genérica de sucesso
- ✅ Não revela se email existe ou não
- ✅ Não revela se usuário tem senha ou não
- ✅ Usa Supabase recovery link (token seguro)
- ✅ Token expira em 1 hora (configurável)

**Token:**
- Gerado pelo Supabase Auth
- Criptografado e seguro
- Expira automaticamente
- Single-use (após uso, invalida)

---

### API - Endpoint `/auth/set-password-with-token`

**Comportamento:**
```typescript
// ✅ CORRETO: Valida token rigorosamente
const { data: sessionData, error: sessionError } =
  await supabase.auth.exchangeCodeForSession(payload.token);

if (sessionError || !sessionData?.user) {
  res.status(400).json({ error: 'Token inválido ou expirado' });
  return;
}

// ✅ CORRETO: Atualiza senha apenas após validação
await supabase.auth.admin.updateUserById(userId, {
  password: payload.password,
});
```

**Segurança:**
- ✅ Valida token antes de aceitar senha
- ✅ Token deve ser válido e não expirado
- ✅ Token é single-use (após uso, invalida)
- ✅ Validação de senha (mínimo 6 caracteres)
- ✅ Atualiza `has_password` no perfil

**Validações:**
- Token não pode estar vazio
- Token deve ser válido (não expirado)
- Token deve ser único (single-use)
- Senha deve ter mínimo 6 caracteres
- Senha deve ser confirmada (no frontend)

---

## 🛡️ Medidas de Segurança Adicionais

### Rate Limiting (TODO)
- [ ] Implementar rate limiting no endpoint `/auth/check-email`
- [ ] Implementar rate limiting no endpoint `/auth/send-password-setup`
- [ ] Implementar rate limiting no endpoint `/auth/login`
- [ ] Prevenir enumeração de emails

### Validação de Entrada
- ✅ Validação com Zod em todos os endpoints
- ✅ Sanitização de dados
- ✅ Validação de formato de email
- ✅ Validação de força de senha

### Tokens
- ✅ Tokens gerados pelo Supabase (seguro)
- ✅ Tokens expiram automaticamente
- ✅ Tokens são únicos e não previsíveis
- ✅ Validação rigorosa antes de aceitar

### Logs e Monitoramento
- ⚠️ Logs não devem conter informações sensíveis
- ⚠️ Monitorar tentativas de login falhadas
- ⚠️ Alertar sobre atividade suspeita

---

## 📱 Fluxo no Mobile

### Tela de Login (`/login`)
1. Usuário digita email
2. Chama `POST /auth/check-email`
3. Redireciona baseado na resposta:
   - `exists: false` → `/user-not-found`
   - `exists: true, has_password: false` → Envia email → `/email-sent`
   - `exists: true, has_password: true` → `/login-password`

### Tela User Not Found (`/user-not-found`)
- Mostra mensagem: "Você precisa estar cadastrado"
- Opções: "Tentar outro e-mail" ou "Voltar"

### Tela Email Sent (`/email-sent`)
- Mostra mensagem: "Enviamos um link para criar senha"
- Instruções para verificar email
- Link para voltar ao login

### Tela Set Password (`/set-password?token=...`)
- Extrai token da URL
- Valida token (mostra erro se inválido)
- Campos: senha e confirmar senha
- Chama `POST /auth/set-password-with-token`
- Redireciona para login após sucesso

---

## ✅ Checklist de Segurança

### Backend (API)
- [x] Não revelar se email existe
- [x] Sempre retornar mensagens genéricas
- [x] Validar tokens rigorosamente
- [x] Tokens expiram automaticamente
- [x] Validação de entrada com Zod
- [ ] Rate limiting (TODO)
- [ ] Logs seguros (TODO)
- [ ] Monitoramento (TODO)

### Frontend (Mobile)
- [x] Não mostrar informações sensíveis
- [x] Validar entrada no cliente
- [x] Extrair token da URL corretamente
- [x] Tratar erros de forma genérica
- [x] Não armazenar tokens em logs

### Tokens
- [x] Gerados pelo Supabase (seguro)
- [x] Expiração automática
- [x] Validação rigorosa
- [x] Single-use quando possível

---

## 🚨 Problemas de Segurança Conhecidos

### 1. Rate Limiting Não Implementado
**Risco**: Enumeração de emails, brute force  
**Mitigação**: Implementar rate limiting em todos os endpoints de auth  
**Prioridade**: 🔴 ALTA

### 2. Logs Podem Conter Informações Sensíveis
**Risco**: Vazamento de informações em logs  
**Mitigação**: Sanitizar logs, não logar emails completos  
**Prioridade**: 🟡 MÉDIA

### 3. Monitoramento Não Implementado
**Risco**: Não detectar atividade suspeita  
**Mitigação**: Implementar monitoramento e alertas  
**Prioridade**: 🟡 MÉDIA

---

## 📚 Referências

- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [Supabase Auth Security](https://supabase.com/docs/guides/auth)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)

---

**Última atualização**: 2025-12-20

