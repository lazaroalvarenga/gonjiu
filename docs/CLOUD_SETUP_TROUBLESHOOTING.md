# Troubleshooting - Setup Supabase Cloud

## Erro: "relation 'profiles' does not exist"

**Problema**: Ao tentar criar um perfil admin, recebe erro que a tabela `profiles` não existe.

**Causa**: As migrations não foram aplicadas corretamente.

**Solução**:

### 1. Verificar se as migrations foram aplicadas

```bash
supabase db remote status
```

Isso mostra quais migrations foram aplicadas.

### 2. Aplicar migrations novamente

```bash
supabase db push
```

### 3. Verificar no Dashboard

No SQL Editor do Dashboard, execute:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

Você deve ver:
- `companies`
- `profiles`
- `subscriptions`
- `invoices`
- `classes`
- `check_ins`
- etc.

### 4. Se as tabelas não existirem

**Opção 1: Aplicar migrations manualmente**

1. Acesse o SQL Editor no Dashboard
2. Copie o conteúdo de `supabase/migrations/20240101000001_initial_schema.sql`
3. Cole no SQL Editor e execute
4. Repita para `20240101000002_row_level_security.sql`

**Opção 2: Verificar logs**

```bash
supabase db push --debug
```

Isso mostra mais detalhes sobre o que está acontecendo.

### 5. Criar company primeiro (OBRIGATÓRIO)

**⚠️ IMPORTANTE**: A company DEVE existir antes de criar qualquer perfil!

```sql
-- Verificar se existe
SELECT id, name FROM companies WHERE id = '00000000-0000-0000-0000-000000000001';

-- Se não existir, criar (OBRIGATÓRIO)
INSERT INTO companies (id, name, pix_key) 
VALUES ('00000000-0000-0000-0000-000000000001', 'Academia Teste', 'test@academia.com')
ON CONFLICT (id) DO NOTHING;
```

**Erro comum**: Se você receber erro `violates foreign key constraint "profiles_company_id_fkey"`, significa que a company não existe. Execute o INSERT acima primeiro.

### 6. Depois criar o perfil

```sql
-- ⚠️ Certifique-se de que a company existe antes!
-- Substitua <uuid-do-usuario> pelo UUID real do usuário criado no Auth

INSERT INTO profiles (id, company_id, role, full_name, email)
VALUES (
  '<uuid-do-usuario>',  -- UUID do usuário do Supabase Auth
  '00000000-0000-0000-0000-000000000001',  -- ID da company criada acima
  'admin',
  'Admin',
  'admin@gonjiu.com'  -- Mesmo email do usuário criado no Auth
)
ON CONFLICT (id) DO NOTHING;
```

**Ordem correta:**
1. ✅ Aplicar migrations (`supabase db push`)
2. ✅ Criar company (passo 5 acima)
3. ✅ Criar usuário no Auth (Dashboard → Authentication → Users)
4. ✅ Criar perfil (passo 6 acima)

---

## Erro: "permission denied to set parameter app.jwt_secret"

**Problema**: Ao aplicar migrations, recebe erro sobre `app.jwt_secret`.

**Solução**: 
- A migration já está corrigida (linha comentada)
- Se ainda aparecer, a migration deve continuar normalmente
- Essa configuração é gerenciada automaticamente no Cloud

---

## Verificar se está linkado corretamente

```bash
# Verificar projeto linkado
cat supabase/.temp/project-ref

# Ou verificar no config
cat supabase/config.toml | grep project_id
```

---

## Resetar e começar do zero

Se nada funcionar:

1. **No Dashboard**: Delete todas as tabelas manualmente (ou use "Reset Database")
2. **Localmente**: 
   ```bash
   supabase link --project-ref sueeuemnhrlawzekbygy
   supabase db push
   ```

---

## Links Úteis

- [Supabase CLI Docs](https://supabase.com/docs/guides/cli)
- [Dashboard](https://supabase.com/dashboard/project/sueeuemnhrlawzekbygy)

