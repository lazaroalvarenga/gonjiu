# 🔧 Como Gerar Tipos TypeScript do Supabase

**Problema:** O arquivo `packages/supabase/src/database.types.ts` está vazio ou desatualizado.

---

## 🚀 Solução Rápida

### Opção 1: Supabase Local (Recomendado para desenvolvimento)

```bash
# 1. Certifique-se que o Supabase local está rodando
cd supabase
supabase start

# 2. Gerar tipos
supabase gen types typescript --local > ../packages/supabase/src/database.types.ts

# 3. Rebuild do package
cd ../packages/supabase
pnpm build
```

### Opção 2: Supabase Cloud (Produção)

```bash
# 1. Linkar com projeto Supabase (se ainda não fez)
cd supabase
supabase link --project-ref YOUR_PROJECT_REF

# 2. Gerar tipos
supabase gen types typescript --linked > ../packages/supabase/src/database.types.ts

# 3. Rebuild do package
cd ../packages/supabase
pnpm build
```

---

## 🔄 Atualizar Tipos Após Migrations

Sempre que você criar uma nova migration ou alterar o schema:

```bash
# 1. Aplicar migrations
cd supabase
supabase db reset  # ou supabase migration up

# 2. Regenerar tipos
supabase gen types typescript --local > ../packages/supabase/src/database.types.ts

# 3. Rebuild
cd ../packages/supabase
pnpm build
```

---

## ⚠️ Problema Comum

**Erro:** `File 'database.types.ts' is not a module`

**Causa:** Arquivo vazio ou mal formatado

**Solução:** Regenerar os tipos conforme instruções acima

---

## 📝 Script Automatizado (Opcional)

Você pode criar um script no `package.json`:

```json
{
  "scripts": {
    "types:generate": "cd supabase && supabase gen types typescript --local > ../packages/supabase/src/database.types.ts && cd ../packages/supabase && pnpm build"
  }
}
```

Depois execute:
```bash
pnpm types:generate
```

---

**Última atualização:** Janeiro 2025

