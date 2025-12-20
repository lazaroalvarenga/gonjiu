# Database Connection Strings

## 🔐 Senha do Banco

A senha do banco de dados local é: `DxnDt3p76r9hNzGi`

⚠️ **IMPORTANTE - SEGURANÇA:**
- Esta senha é **apenas para desenvolvimento local**
- Esta senha está documentada aqui para facilitar o setup
- **Nunca** use esta senha em produção
- **Nunca** commite arquivos `.env.local` com senhas reais
- Em produção, use senhas fortes e rotacione regularmente

---

## 📝 Connection Strings

### Supabase Local

**Formato:**
```
postgresql://postgres:[PASSWORD]@localhost:54322/postgres
```

**Com a senha:**
```
postgresql://postgres:DxnDt3p76r9hNzGi@localhost:54322/postgres
```

### Supabase Cloud

**Credenciais do Projeto:**
- **Project Ref**: `sueeuemnhrlawzekbygy`
- **URL**: `https://sueeuemnhrlawzekbygy.supabase.co`
- **Anon Key (Publishable)**: `sb_publishable_HSJLhmTvOry4G4UUZX93rg_lnLMozwq`
  - ✅ Segura para cliente (mobile/web)
- **Service Role Key (Secret)**: `sb_secret_C5-5967rqk2lILEmkmGO_w_1yOs7XX9`
  - ⚠️ **NUNCA** exponha no cliente
  - ✅ Use apenas em API/Worker (servidor)

⚠️ **IMPORTANTE - SEGURANÇA**: 
- A chave "publishable" é a **anon key** (segura para cliente)
- A chave "secret" é a **service role key** (apenas servidor)
- Nunca commite essas credenciais no git
- Nunca exponha a service role key no cliente

**Connection String (formato):**
```
postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
```

**Para obter a connection string completa:**
1. Acesse o Dashboard: https://supabase.com/dashboard/project/sueeuemnhrlawzekbygy
2. Vá em **Settings** → **Database**
3. Copie a connection string (use a senha do banco)

---

## 🔧 Configuração por App

### API (apps/api/.env.local)

**Supabase Local - Connection String (futuro):**
```env
DATABASE_URL=postgresql://postgres:DxnDt3p76r9hNzGi@localhost:54322/postgres
```

**Supabase Local - Data API (atual):**
```env
SUPABASE_URL=http://localhost:54321
SUPABASE_SERVICE_ROLE_KEY=<obtenha-com-supabase-status>
```

**Supabase Cloud - Data API (atual):**
```env
SUPABASE_URL=https://sueeuemnhrlawzekbygy.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_C5-5967rqk2lILEmkmGO_w_1yOs7XX9
```

**Supabase Cloud - Connection String (futuro):**
```env
DATABASE_URL=postgresql://postgres.[sueeuemnhrlawzekbygy]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
```

### Worker (apps/worker/.env.local)

**Supabase Local - Connection String (futuro):**
```env
DATABASE_URL=postgresql://postgres:DxnDt3p76r9hNzGi@localhost:54322/postgres
```

**Supabase Local - Data API (atual):**
```env
SUPABASE_URL=http://localhost:54321
SUPABASE_SERVICE_ROLE_KEY=<obtenha-com-supabase-status>
```

**Supabase Cloud - Data API (atual):**
```env
SUPABASE_URL=https://sueeuemnhrlawzekbygy.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_C5-5967rqk2lILEmkmGO_w_1yOs7XX9
```

### Mobile (apps/mobile/.env.local)

**Supabase Local:**
```env
EXPO_PUBLIC_SUPABASE_URL=http://localhost:54321
EXPO_PUBLIC_SUPABASE_ANON_KEY=<obtenha-com-supabase-status>
```

**Supabase Cloud:**
```env
EXPO_PUBLIC_SUPABASE_URL=https://sueeuemnhrlawzekbygy.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_HSJLhmTvOry4G4UUZX93rg_lnLMozwq
```

---

## 🚀 Como Obter Service Role Key

### Supabase Local
```bash
supabase status
```
Copie o valor de `service_role key`.

### Supabase Cloud
**Service Role Key já documentada:**
- `sb_secret_C5-5967rqk2lILEmkmGO_w_1yOs7XX9`

⚠️ **IMPORTANTE**: 
- ⚠️ **Nunca** exponha esta chave no cliente!
- ✅ Use apenas em API/Worker (servidor)
- Esta chave tem acesso total ao banco (bypass RLS)

**Para obter novamente (se necessário):**
1. Acesse: https://supabase.com/dashboard/project/sueeuemnhrlawzekbygy
2. Vá em **Settings** → **API**
3. Copie o valor de **service_role** (secret key)

---

## ⚠️ Segurança

### ✅ Fazer:
- Usar `.env.local` (já está no `.gitignore`)
- Usar variáveis de ambiente
- Rotacionar senhas em produção

### ❌ Nunca:
- Commitar `.env.local` no git
- Expor senhas em código
- Usar senhas de produção em desenvolvimento

---

## 📚 Referências

- [Supabase Connection String](https://supabase.com/docs/guides/database/connecting-to-postgres)
- [node-postgres Connection String](https://node-postgres.com/features/connecting)

