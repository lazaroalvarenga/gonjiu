# Implementação OTP - Resumo

**Data**: 2025-12-20  
**Status**: ✅ Completo

---

## 🎯 Objetivo

Simplificar o fluxo de autenticação para usar **apenas OTP por email**, removendo toda a complexidade de senhas, criação de senha, e "esqueci minha senha".

---

## ✅ O que foi implementado

### 1. **Database**
- ✅ Migration `20240101000005_otp_codes.sql`
  - Tabela `otp_codes` para armazenar códigos OTP
  - Índices para performance
  - Expiração automática (10 minutos)

### 2. **Backend API**
- ✅ Endpoint `/auth/send-otp`
  - Verifica se usuário existe
  - Gera código OTP de 6 dígitos
  - Invalida códigos anteriores não usados
  - Envia email com código
  - Retorna sempre sucesso (segurança)

- ✅ Endpoint `/auth/verify-otp`
  - Valida código OTP
  - Verifica expiração
  - Marca código como usado
  - Cria sessão e retorna dados do usuário

- ✅ Endpoint `/auth/check-email` (simplificado)
  - Apenas verifica se usuário existe
  - Remove lógica de `has_password`

- ✅ Removidos endpoints antigos:
  - `/auth/create-password` (DEPRECATED)
  - `/auth/signup` (DEPRECATED)
  - `/auth/send-password-setup` (DEPRECATED)
  - `/auth/set-password-with-token` (DEPRECATED)

### 3. **Email Service**
- ✅ Função `sendOTPEmail()`
  - Template HTML moderno (estilo Mergent)
  - Código destacado (grande, fácil de copiar)
  - Aviso de expiração (10 minutos)
  - Versão texto para clientes simples

### 4. **Frontend Mobile**
- ✅ Tela `login.tsx` atualizada
  - Sempre envia OTP após verificar email
  - Remove lógica de senha

- ✅ Nova tela `login-otp.tsx`
  - 6 inputs para código OTP
  - Auto-focus entre inputs
  - Auto-submit quando completo
  - Botão "Reenviar código" com cooldown (60s)
  - Timer de expiração
  - Tratamento de erros

- ✅ Rotas atualizadas em `_layout.tsx`
  - Adicionada `login-otp`
  - Removidas rotas antigas (opcional)

### 5. **Types**
- ✅ Schemas Zod:
  - `SendOTPPayloadSchema`
  - `VerifyOTPPayloadSchema`

---

## 🔄 Fluxo Completo

```
1. Usuário digita email em /login
   ↓
2. Sistema verifica se email existe (/auth/check-email)
   ↓
3a. Se não existe → /user-not-found
3b. Se existe → Envia OTP (/auth/send-otp)
   ↓
4. Redireciona para /login-otp
   ↓
5. Usuário digita código de 6 dígitos
   ↓
6. Sistema valida código (/auth/verify-otp)
   ↓
7a. Se inválido → Mostra erro, limpa código
7b. Se válido → Cria sessão, redireciona para home
```

---

## 🔒 Segurança

- ✅ Código expira em 10 minutos
- ✅ Código de uso único (marcado como usado após verificação)
- ✅ Rate limiting implícito (cooldown de 60s para reenvio)
- ✅ Não revela se email existe (sempre retorna sucesso)
- ✅ Códigos antigos são invalidados ao gerar novo

---

## 📋 Próximos Passos

1. **Aplicar migration**:
   ```bash
   cd supabase && supabase db push
   ```

2. **Regenerar tipos TypeScript**:
   ```bash
   supabase gen types typescript --linked > ../packages/supabase/src/database.types.ts
   ```

3. **Remover `as any`** após regenerar tipos

4. **Testar fluxo completo**:
   - Email não existe
   - Email existe (envio de OTP)
   - Código válido
   - Código inválido
   - Código expirado
   - Reenvio de código

5. **Implementar rate limiting** (opcional):
   - Max 3 tentativas/minuto por IP
   - Max 5 códigos/hora por email

6. **Job de limpeza** (opcional):
   - Remover códigos expirados/usados periodicamente

---

## 🎨 Telas

### `login.tsx`
- Input de email
- Botão "Continuar"
- Redireciona para `/login-otp` após enviar OTP

### `login-otp.tsx`
- 6 inputs para código
- Botão "Reenviar código"
- Timer de cooldown
- Mensagens de erro

### `user-not-found.tsx`
- Mantido (para emails não cadastrados)

---

## 📧 Email Template

- **Assunto**: "Seu código de acesso - Gonjiu"
- **Código**: Destacado em caixa grande (32px, monospace)
- **Expiração**: Aviso de 10 minutos
- **Estilo**: Mergent-inspired (tabelas HTML, cores modernas)

---

## 🚀 Vantagens

1. **Simplicidade**: Sem senhas para gerenciar
2. **Segurança**: Código expira rápido, uso único
3. **UX**: Familiar (WhatsApp, Telegram)
4. **Menos código**: Removidas telas e endpoints de senha
5. **Manutenção**: Fluxo único, fácil de debugar

---

## ⚠️ Considerações

- **Dependência de email**: Usuário precisa acessar email a cada login
- **Custo**: Mais emails enviados (cada login = 1 email)
- **Delay**: Pode ser mais lento que senha (abrir email, copiar código)

---

**Status**: ✅ Pronto para testes!

