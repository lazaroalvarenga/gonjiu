# Opções de Desenvolvimento

## 🎯 Duas Opções Disponíveis

### Opção 1: Supabase Local (Recomendado) ✅
- ✅ Controle total
- ✅ Gratuito e ilimitado
- ✅ Funciona offline
- ✅ Migrations rápidas
- ✅ Reset fácil
- ✅ Sem custos
- ⚠️ Requer Docker

### Opção 2: Supabase Cloud (Remoto) ☁️
- ✅ Não precisa Docker
- ✅ Setup mais rápido inicialmente
- ✅ Acesso de qualquer lugar
- ⚠️ Requer internet
- ⚠️ Limites do plano gratuito
- ⚠️ Migrations mais lentas
- ⚠️ Reset mais complicado

---

## 🚀 Opção 1: Desenvolvimento com Supabase Local

### Setup

```bash
# 1. Instalar Supabase CLI
brew install supabase/tap/supabase

# 2. Iniciar Supabase local
cd supabase
supabase start

# 3. Aplicar migrations
supabase db reset  # ou supabase migration up

# 4. Gerar tipos
supabase gen types typescript --local > ../packages/supabase/src/database.types.ts
```

### Variáveis de Ambiente

**apps/mobile/.env.local:**
```env
EXPO_PUBLIC_SUPABASE_URL=http://localhost:54321
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-key-do-supabase-status>
```

**apps/api/.env.local:**
```env
SUPABASE_URL=http://localhost:54321
SUPABASE_SERVICE_ROLE_KEY=<service-role-key-do-supabase-status>
```

**apps/worker/.env.local:**
```env
SUPABASE_URL=http://localhost:54321
SUPABASE_SERVICE_ROLE_KEY=<service-role-key-do-supabase-status>
```

### Obter as Chaves

```bash
supabase status
# Copie as chaves mostradas
```

---

## ☁️ Opção 2: Desenvolvimento com Supabase Cloud

### Setup

1. **Criar projeto no Supabase Cloud**
   - Acesse https://supabase.com
   - Crie uma conta (plano gratuito disponível)
   - Crie um novo projeto
   - Aguarde o provisionamento (~2 minutos)

2. **Aplicar migrations**
   ```bash
   # Linkar projeto local com remoto
   cd supabase
   supabase link --project-ref <seu-project-ref>
   
   # Aplicar migrations
   supabase db push
   ```

3. **Gerar tipos**
   ```bash
   supabase gen types typescript --linked > ../packages/supabase/src/database.types.ts
   ```

### Variáveis de Ambiente

**apps/mobile/.env.local:**
```env
EXPO_PUBLIC_SUPABASE_URL=https://<seu-project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-key-do-dashboard>
```

**apps/api/.env.local:**
```env
SUPABASE_URL=https://<seu-project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key-do-dashboard>
```

**apps/worker/.env.local:**
```env
SUPABASE_URL=https://<seu-project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key-do-dashboard>
```

### Obter as Chaves

1. Acesse o Dashboard do Supabase
2. Vá em **Settings** → **API**
3. Copie:
   - **Project URL** → `EXPO_PUBLIC_SUPABASE_URL` / `SUPABASE_URL`
   - **anon public** → `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ nunca exponha no cliente!)

### Limitações do Plano Gratuito

- 500MB de banco de dados
- 2GB de bandwidth/mês
- 50,000 usuários ativos/mês
- Sem backups automáticos (apenas diários)

**Para desenvolvimento MVP, geralmente é suficiente.**

---

## 🔄 Migrando entre Local e Cloud

### De Local para Cloud

```bash
# 1. Linkar projeto
cd supabase
supabase link --project-ref <seu-project-ref>

# 2. Aplicar migrations
supabase db push

# 3. Atualizar variáveis de ambiente
# (usar URLs e chaves do cloud)
```

### De Cloud para Local

```bash
# 1. Iniciar local
cd supabase
supabase start

# 2. Aplicar migrations (já estão no código)
supabase db reset

# 3. Atualizar variáveis de ambiente
# (usar URLs e chaves do local)
```

---

## 🎯 Qual Escolher?

### Use Supabase Local se:
- ✅ Você tem Docker instalado
- ✅ Quer desenvolvimento rápido
- ✅ Quer testar migrations/resets frequentemente
- ✅ Quer trabalhar offline
- ✅ Quer controle total

### Use Supabase Cloud se:
- ✅ Você não tem/quer instalar Docker
- ✅ Quer testar em ambiente mais próximo de produção
- ✅ Precisa acessar de múltiplos lugares
- ✅ Quer compartilhar dados com time
- ✅ Está testando integrações externas

---

## 💡 Recomendação

**Para desenvolvimento diário**: Use **Supabase Local**
- Mais rápido
- Mais controle
- Sem custos
- Reset fácil

**Para testes/staging**: Use **Supabase Cloud**
- Ambiente mais próximo de produção
- Pode compartilhar com time
- Testa limites reais

**Ideal**: Use ambos!
- Local para desenvolvimento
- Cloud para staging/demo

---

## 🚨 Importante: Segurança

### Nunca commite:
- ❌ `.env` ou `.env.local` com chaves reais
- ❌ Service Role Key em código cliente
- ❌ Chaves de produção

### Sempre use:
- ✅ `.env.example` com placeholders
- ✅ `.gitignore` para `.env.local`
- ✅ Anon Key no cliente (é segura)
- ✅ Service Role Key apenas no servidor

---

## 📝 Checklist de Setup

### Supabase Local
- [ ] Docker instalado e rodando
- [ ] Supabase CLI instalado
- [ ] `supabase start` executado
- [ ] Migrations aplicadas
- [ ] Tipos gerados
- [ ] Variáveis de ambiente configuradas
- [ ] Usuário admin criado

### Supabase Cloud
- [ ] Conta criada no Supabase
- [ ] Projeto criado
- [ ] Projeto linkado (`supabase link`)
- [ ] Migrations aplicadas (`supabase db push`)
- [ ] Tipos gerados
- [ ] Variáveis de ambiente configuradas
- [ ] Usuário admin criado

---

## 🔗 Links Úteis

- [Supabase Local Docs](https://supabase.com/docs/guides/cli/local-development)
- [Supabase Cloud Dashboard](https://app.supabase.com)
- [Supabase CLI Reference](https://supabase.com/docs/reference/cli)

