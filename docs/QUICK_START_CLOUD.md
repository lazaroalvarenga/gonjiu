# Quick Start - Supabase Cloud

## 🚀 Setup Rápido com Supabase Cloud

### Credenciais do Projeto

- **URL**: `https://sueeuemnhrlawzekbygy.supabase.co`
- **Project Ref**: `sueeuemnhrlawzekbygy`
- **Anon Key (Publishable)**: `sb_publishable_HSJLhmTvOry4G4UUZX93rg_lnLMozwq`
  - ✅ Segura para usar no cliente (mobile/web)
- **Service Role Key (Secret)**: `sb_secret_C5-5967rqk2lILEmkmGO_w_1yOs7XX9`
  - ⚠️ **NUNCA** exponha no cliente
  - ✅ Use apenas em API/Worker (servidor)
  - ✅ Esta é a chave pública (anon key)

### 1. Linkar Projeto Local

```bash
cd supabase
supabase link --project-ref sueeuemnhrlawzekbygy
```

### 2. Aplicar Migrations

```bash
supabase db push
```

⚠️ **Nota**: Se encontrar erro de permissão sobre `app.jwt_secret`, isso é normal. A migration já está configurada para pular essa linha no Cloud (ela está comentada). O erro não deve aparecer, mas se aparecer, pode ignorar - a migration continuará normalmente.

✅ **Verificar se as migrations foram aplicadas:**
```bash
# Verificar status
supabase db remote status
```

Se as migrations não foram aplicadas, tente novamente:
```bash
supabase db push
```

### 3. Gerar Tipos TypeScript

```bash
supabase gen types typescript --linked > ../packages/supabase/src/database.types.ts
```

### 4. Configurar Variáveis de Ambiente

#### Mobile (apps/mobile/.env.local)
```env
EXPO_PUBLIC_SUPABASE_URL=https://sueeuemnhrlawzekbygy.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_HSJLhmTvOry4G4UUZX93rg_lnLMozwq
```

> 💡 **Dica**: Você pode copiar do arquivo `env.cloud.example` na raiz do projeto.

#### API (apps/api/.env.local)
```env
SUPABASE_URL=https://sueeuemnhrlawzekbygy.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_C5-5967rqk2lILEmkmGO_w_1yOs7XX9
```

#### Worker (apps/worker/.env.local)
```env
SUPABASE_URL=https://sueeuemnhrlawzekbygy.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_C5-5967rqk2lILEmkmGO_w_1yOs7XX9
```

> 💡 **Nota**: A service role key já está documentada acima. Não precisa obter no dashboard.

### 6. Verificar se as Migrations Foram Aplicadas

**IMPORTANTE**: Antes de criar o usuário admin, certifique-se de que as migrations foram aplicadas!

```bash
# Verificar status das migrations
supabase db remote status
```

Se as migrations não foram aplicadas, execute:
```bash
supabase db push
```

**Verificar se as tabelas existem:**
No SQL Editor do Dashboard, execute:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

Você deve ver tabelas como: `companies`, `profiles`, `subscriptions`, `invoices`, etc.

### 7. Criar Company e Dados Iniciais

**⚠️ IMPORTANTE: Execute este passo ANTES de criar o usuário admin!**

**Opção 1: Usar arquivo seed (recomendado)**

No SQL Editor do Dashboard:
1. Abra o arquivo `supabase/seed-cloud.sql`
2. Copie todo o conteúdo
3. Cole no SQL Editor
4. Execute

**Opção 2: Executar manualmente**

No SQL Editor do Dashboard, execute:

```sql
-- 1. Criar a company (obrigatório antes de criar profiles)
INSERT INTO companies (id, name, pix_key) 
VALUES ('00000000-0000-0000-0000-000000000001', 'Academia Teste', 'test@academia.com')
ON CONFLICT (id) DO NOTHING;

-- 2. Criar níveis de graduação
INSERT INTO graduation_levels (id, company_id, name, belt_color, order_index) VALUES
  ('00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001', 'Branca', 'white', 1),
  ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001', 'Azul', 'blue', 2),
  ('00000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000001', 'Roxa', 'purple', 3),
  ('00000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-000000000001', 'Marrom', 'brown', 4),
  ('00000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000001', 'Preta', 'black', 5)
ON CONFLICT DO NOTHING;

-- 3. Criar produto e preço
INSERT INTO products (id, company_id, name, description, active) VALUES
  ('00000000-0000-0000-0000-000000000020', '00000000-0000-0000-0000-000000000001', 'Mensalidade Jiu-Jitsu', 'Plano mensal de Jiu-Jitsu', true)
ON CONFLICT DO NOTHING;

-- ⚠️ IMPORTANTE: product_id deve ser o mesmo ID do product criado acima (00000000-0000-0000-0000-000000000020)
INSERT INTO prices (id, product_id, amount, currency, interval_type, active) VALUES
  ('00000000-0000-0000-0000-000000000030', '00000000-0000-0000-0000-000000000020', 15000, 'BRL', 'month', true)
ON CONFLICT DO NOTHING;

-- 4. Criar aulas de exemplo
INSERT INTO classes (id, company_id, name, description, day_of_week, start_time, end_time, active) VALUES
  ('00000000-0000-0000-0000-000000000040', '00000000-0000-0000-0000-000000000001', 'Jiu-Jitsu Iniciantes', 'Aula para iniciantes', 1, '19:00:00', '20:30:00', true),
  ('00000000-0000-0000-0000-000000000041', '00000000-0000-0000-0000-000000000001', 'Jiu-Jitsu Avançado', 'Aula para alunos avançados', 3, '19:00:00', '20:30:00', true)
ON CONFLICT DO NOTHING;
```

### 8. Criar Usuário Admin

**⚠️ Só execute este passo DEPOIS de criar a company!**

1. No Dashboard, vá em **Authentication** → **Users**
2. Clique em **Add User** → **Create new user**
3. Crie um usuário com email e senha
4. Copie o UUID do usuário (exemplo: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)
5. No SQL Editor, execute:

```sql
-- Verificar se a company existe
SELECT id, name FROM companies WHERE id = '00000000-0000-0000-0000-000000000001';

-- Criar o perfil admin (substitua <uuid-do-usuario> pelo UUID real)
INSERT INTO profiles (id, company_id, role, full_name, email)
VALUES (
  '<uuid-do-usuario>',  -- ⚠️ Substitua pelo UUID do usuário criado no passo 4
  '00000000-0000-0000-0000-000000000001',
  'admin',
  'Admin',
  'admin@gonjiu.com'  -- ⚠️ Use o mesmo email do usuário criado
)
ON CONFLICT (id) DO NOTHING;
```

**Exemplo completo:**
```sql
-- Se o UUID do usuário for: a1b2c3d4-e5f6-7890-abcd-ef1234567890
-- E o email for: admin@test.com

INSERT INTO profiles (id, company_id, role, full_name, email)
VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  '00000000-0000-0000-0000-000000000001',
  'admin',
  'Admin',
  'admin@test.com'
);
```

### 9. Testar

```bash
# API
pnpm dev:api
# Teste: curl http://localhost:3001/health

# Mobile
pnpm dev:mobile
```

---

## 🔗 Links Úteis

- **Dashboard**: https://supabase.com/dashboard/project/sueeuemnhrlawzekbygy
- **API Docs**: https://sueeuemnhrlawzekbygy.supabase.co/rest/v1/
- **Studio**: https://supabase.com/dashboard/project/sueeuemnhrlawzekbygy/editor

---

## ⚠️ Segurança

- ✅ **Anon Key** (`sb_publishable_...`) pode ser exposta no cliente (mobile)
  - Esta é a chave pública, segura para uso no cliente
- ❌ **Service Role Key** (`sb_secret_...`) **NUNCA** no cliente
  - ⚠️ Esta chave tem acesso total ao banco (bypass RLS)
  - ✅ Use apenas em API/Worker (servidor)
  - ❌ Nunca no mobile/web
- ❌ Nunca commite `.env.local` com chaves reais
- ✅ Use `env.cloud.example` como template
- ✅ Arquivos `.example` podem ser commitados (não contêm secrets)

---

## 📝 Próximos Passos

1. Aplicar migrations: `supabase db push`
2. Gerar tipos: `supabase gen types typescript --linked`
3. Configurar variáveis de ambiente
4. Criar usuário admin
5. Começar desenvolvimento!

Veja [docs/DEVELOPMENT_SETUP.md](./DEVELOPMENT_SETUP.md) para mais detalhes.

**Problemas?** Veja [docs/CLOUD_SETUP_TROUBLESHOOTING.md](./CLOUD_SETUP_TROUBLESHOOTING.md) para troubleshooting específico do Cloud.

**Erro "violates foreign key constraint"?** 
- A company não existe! Execute o passo 7 primeiro (criar company).
- Veja [docs/CLOUD_SETUP_TROUBLESHOOTING.md](./CLOUD_SETUP_TROUBLESHOOTING.md) seção 5.

