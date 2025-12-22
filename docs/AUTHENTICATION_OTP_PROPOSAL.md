# Proposta: Autenticação com Código OTP por Email

**Data**: 2025-12-20  
**Status**: 💡 Proposta

---

## 🎯 Contexto

Atualmente, o fluxo de autenticação usa:
- **Com senha**: Login tradicional com email + senha
- **Sem senha**: Envio de link para criar senha

**Proposta**: Substituir ou adicionar opção de **código OTP por email** (opt-in).

---

## ✅ Vantagens do OTP

### 1. **Simplicidade**
- ✅ Usuário não precisa criar/lembrar senha
- ✅ Menos fricção no login
- ✅ Ideal para usuários casuais

### 2. **Segurança**
- ✅ Código expira rapidamente (5-10 minutos)
- ✅ Código de uso único (não pode ser reutilizado)
- ✅ Não há senha para vazar
- ✅ Menos vulnerável a ataques de força bruta

### 3. **Contexto do Gonjiu**
- ✅ Ideal para crianças (guardian gerencia)
- ✅ Ideal para usuários que não usam o app frequentemente
- ✅ Padrão moderno (WhatsApp, Telegram, etc.)

### 4. **Experiência**
- ✅ Mais rápido que criar senha
- ✅ Familiar para usuários modernos
- ✅ Funciona bem em mobile

---

## ⚠️ Desvantagens

### 1. **Dependência de Email**
- ❌ Precisa acessar email a cada login
- ❌ Se perder acesso ao email, fica bloqueado
- ❌ Pode ser mais lento (abrir email, copiar código)

### 2. **Custos**
- ⚠️ Mais emails enviados (cada login = 1 email)
- ⚠️ Depende de serviço de email confiável

### 3. **Edge Cases**
- ⚠️ Email não chega (spam, delay)
- ⚠️ Código expira antes de usar
- ⚠️ Múltiplos dispositivos (código usado em um, inválido no outro)

---

## 🎨 Proposta de Fluxo

### Opção 1: OTP como Padrão (Sem Senha)
```
1. Usuário digita email
2. Sistema envia código OTP (6 dígitos)
3. Usuário digita código
4. Login realizado
```

### Opção 2: Opt-In (Usuário Escolhe)
```
1. Usuário digita email
2. Sistema pergunta: "Como prefere fazer login?"
   - [ ] Código por email (recomendado)
   - [ ] Senha
3. Fluxo correspondente
```

### Opção 3: Híbrido (Recomendado para MVP)
```
1. Usuário digita email
2. Sistema verifica:
   - Se tem senha → Tela de senha
   - Se não tem senha → Envia OTP automaticamente
3. Usuário pode optar por criar senha depois (opcional)
```

---

## 📊 Comparação: OTP vs Senha

| Aspecto | OTP | Senha |
|---------|-----|-------|
| **Fricção inicial** | ⭐⭐⭐ Baixa | ⭐⭐ Média |
| **Fricção no login** | ⭐⭐ Média (abrir email) | ⭐⭐⭐ Baixa |
| **Segurança** | ⭐⭐⭐ Alta | ⭐⭐ Média |
| **Esqueci senha** | ⭐⭐⭐ Não precisa | ⭐ Baixa (fluxo complexo) |
| **Custo** | ⭐⭐ Médio (emails) | ⭐⭐⭐ Baixo |
| **Familiaridade** | ⭐⭐⭐ Alta (moderno) | ⭐⭐⭐ Alta (tradicional) |

---

## 🚀 Implementação Proposta

### 1. **Tabela de Códigos OTP**
```sql
CREATE TABLE otp_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  code TEXT NOT NULL, -- 6 dígitos
  type TEXT NOT NULL CHECK (type IN ('login', 'setup')),
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_otp_codes_code ON otp_codes(code);
CREATE INDEX idx_otp_codes_user_id ON otp_codes(user_id);
CREATE INDEX idx_otp_codes_expires_at ON otp_codes(expires_at);
```

### 2. **Fluxo de Login com OTP**

#### Endpoint: `/auth/send-otp`
```typescript
POST /auth/send-otp
Body: { email: string }

Response: {
  success: true,
  message: "Código enviado para seu email"
}
```

#### Endpoint: `/auth/verify-otp`
```typescript
POST /auth/verify-otp
Body: { email: string, code: string }

Response: {
  success: true,
  user: { ... },
  session: { access_token, refresh_token }
}
```

### 3. **Telas Mobile**

#### `login.tsx` (atual)
- Usuário digita email
- Sistema verifica: tem senha? → `/login-password` | não tem? → `/login-otp`

#### `login-otp.tsx` (nova)
- Mostra email
- Campo para código (6 dígitos)
- Botão "Reenviar código"
- Timer de expiração

### 4. **Email Template**
```
Assunto: Seu código de acesso - Gonjiu

Olá, [Nome]!

Seu código de acesso é:

[123456]

Este código expira em 10 minutos.

Se você não solicitou este código, ignore este email.
```

---

## 🎯 Recomendação para MVP

### **Opção Híbrida (Recomendada)**

1. **Usuário sem senha**: OTP automático
   - Mais simples
   - Menos fricção
   - Seguro

2. **Usuário com senha**: Escolha
   - Pode usar senha (rápido)
   - Pode usar OTP (se esquecer senha)

3. **Opt-in para senha**: Opcional
   - Usuário pode criar senha depois
   - "Quer criar uma senha para login mais rápido?"

### **Vantagens desta Abordagem**
- ✅ Funciona para todos os casos
- ✅ Flexível (usuário escolhe)
- ✅ Seguro (OTP por padrão)
- ✅ Familiar (senha como opção)

---

## 📋 Checklist de Implementação

### Backend
- [ ] Criar migration `otp_codes` table
- [ ] Endpoint `/auth/send-otp`
- [ ] Endpoint `/auth/verify-otp`
- [ ] Função `sendOTPEmail()` no serviço de email
- [ ] Rate limiting (max 3 tentativas/minuto)
- [ ] Limpeza de códigos expirados (job)

### Frontend
- [ ] Tela `login-otp.tsx`
- [ ] Input de código (6 dígitos, auto-focus)
- [ ] Timer de expiração
- [ ] Botão "Reenviar código"
- [ ] Integração com `/auth/verify-otp`

### Email
- [ ] Template de email OTP
- [ ] Código destacado (grande, fácil de copiar)
- [ ] Aviso de expiração

### Segurança
- [ ] Rate limiting por IP
- [ ] Rate limiting por email
- [ ] Código expira em 10 minutos
- [ ] Código de uso único
- [ ] Logs de tentativas

---

## 🔄 Migração do Fluxo Atual

### Fase 1: Adicionar OTP (Sem Quebrar)
1. Implementar OTP como opção adicional
2. Manter fluxo de senha funcionando
3. Testar ambos os fluxos

### Fase 2: Tornar OTP Padrão
1. Usuários sem senha → OTP automático
2. Usuários com senha → Escolha (senha ou OTP)
3. Opção de criar senha (opt-in)

### Fase 3: Deprecar Senha (Opcional)
1. Novos usuários só OTP
2. Usuários existentes podem migrar
3. Remover código de senha (futuro)

---

## 💡 Conclusão

**OTP por email é uma excelente opção para o MVP**, especialmente considerando:

1. **Contexto**: Escolas de jiu-jitsu, usuários podem ser crianças
2. **Simplicidade**: Menos fricção, mais seguro
3. **Moderno**: Padrão atual (WhatsApp, Telegram)
4. **Flexível**: Pode ser opt-in ou padrão

**Recomendação**: Implementar como **opção híbrida** (OTP para quem não tem senha, escolha para quem tem).

---

**Próximo passo**: Decidir se implementamos OTP como padrão ou opt-in.

