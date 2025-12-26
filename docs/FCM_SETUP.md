# 🚀 Setup FCM - Guia Rápido

**Data:** Janeiro 2025  
**⚠️ DEPRECATED:** Veja [FIREBASE_SETUP_COMPLETE.md](./FIREBASE_SETUP_COMPLETE.md) para guia completo atualizado.

---

## 📋 Passos Rápidos

### 1. Aplicar Migration (Supabase)

```bash
# Via Supabase Dashboard
# 1. Acesse Supabase Dashboard → SQL Editor
# 2. Execute: supabase/migrations/20240101000009_push_tokens.sql

# OU via CLI
supabase migration up 20240101000009_push_tokens
```

### 2. Configurar Firebase (Produção)

**Para desenvolvimento:** Não precisa! Expo gerencia FCM automaticamente.

**Para produção:** Veja [FIREBASE_SETUP_COMPLETE.md](./FIREBASE_SETUP_COMPLETE.md)

### 3. Regenerar Tipos TypeScript

```bash
cd supabase
supabase gen types typescript --local > ../packages/supabase/src/database.types.ts
# ou --linked para cloud
```

---

## ✅ O que já está funcionando

- ✅ Serviço de push notifications criado
- ✅ Endpoints de API atualizados
- ✅ Job de lembretes integrado
- ✅ Migration SQL criada
- ✅ Plugin expo-notifications configurado

---

**📖 Guia Completo:** [FIREBASE_SETUP_COMPLETE.md](./FIREBASE_SETUP_COMPLETE.md)  
**Última atualização:** Janeiro 2025

