# 🚀 Setup FCM - Passos Necessários

**Data:** Janeiro 2025

---

## ⚠️ Importante

Após aplicar a migration `20240101000009_push_tokens.sql`, você precisa:

### 1. Aplicar a Migration

```bash
# Via Supabase Dashboard
# 1. Acesse Supabase Dashboard
# 2. Vá em SQL Editor
# 3. Execute o conteúdo de supabase/migrations/20240101000009_push_tokens.sql

# OU via CLI (se configurado)
supabase migration up 20240101000009_push_tokens
```

### 2. Regenerar Tipos TypeScript

```bash
# No Supabase Dashboard
# 1. Vá em Settings > API
# 2. Copie o conteúdo de "TypeScript types"
# 3. Cole em packages/supabase/src/database.types.ts

# OU via CLI (se configurado)
supabase gen types typescript --project-id YOUR_PROJECT_ID > packages/supabase/src/database.types.ts
```

### 3. Verificar

Após regenerar os tipos, os erros de TypeScript devem desaparecer.

---

## ✅ O que já está funcionando

- ✅ Serviço de push notifications criado
- ✅ Endpoints de API atualizados
- ✅ Job de lembretes integrado
- ✅ Migration SQL criada

---

**Última atualização:** Janeiro 2025

