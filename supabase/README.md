# Supabase Local Development

This directory contains the Supabase configuration for local development.

## Prerequisites

Install the Supabase CLI:

```bash
# macOS
brew install supabase/tap/supabase

# Or via npm
npm install -g supabase
```

## Getting Started

1. **Start Supabase locally:**
   ```bash
   supabase start
   ```
   ⏱️ Pode demorar 1-2 minutos na primeira vez (baixa imagens Docker)

2. **Check status:**
   ```bash
   supabase status
   ```

3. **Stop Supabase:**
   ```bash
   supabase stop
   ```

## Configuration

The local Supabase instance will be available at:
- **API URL**: `http://localhost:54321`
- **Studio**: `http://localhost:54323`
- **DB Port**: `54322`
- **Anon Key**: Check with `supabase status`

## Migrations

1. **Create a new migration:**
   ```bash
   supabase migration new <migration_name>
   ```

2. **Apply migrations:**
   
   **Para Supabase Local:**
   
   **Opção 1: Reset completo (mais lento, mas garante estado limpo)**
   ```bash
   supabase db reset  # Resets DB and applies all migrations + seed
   ```
   ⚠️ **Nota**: Este comando pode demorar 30-60 segundos sem feedback. Ele:
   - Para os containers Docker
   - Recria o banco do zero
   - Aplica todas as migrations
   - Executa o seed
   - Reinicia os serviços
   
   **Opção 2: Aplicar apenas migrations pendentes (mais rápido)**
   ```bash
   supabase migration up  # Applies pending migrations only
   ```
   ✅ Use esta opção quando já tem o banco rodando e só quer aplicar novas migrations
   
   **Para Supabase Cloud:**
   ```bash
   supabase db push  # Pushes migrations to remote database
   ```
   ⚠️ **Nota**: A migration `20240101000001_initial_schema.sql` tem uma linha comentada para `app.jwt_secret` que só funciona localmente. No Cloud, isso é gerenciado automaticamente.
   
   **Opção 3: Ver o que está acontecendo (debug)**
   ```bash
   # Em outro terminal, monitore os logs do Docker (apenas local)
   docker logs supabase_db_gonjiu -f
   ```

3. **Generate TypeScript types:**
   ```bash
   supabase gen types typescript --local > ../packages/supabase/src/database.types.ts
   ```

## Connecting Apps

### Mobile App
Set in `apps/mobile/.env.local`:

**Para Supabase Local:**
```
EXPO_PUBLIC_SUPABASE_URL=http://localhost:54321
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-key-from-supabase-status>
```

**Para Supabase Cloud:**
```
EXPO_PUBLIC_SUPABASE_URL=https://<seu-project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-key-from-dashboard>
```

### API
Set in `apps/api/.env.local`:

**Para Supabase Local:**
```
SUPABASE_URL=http://localhost:54321
SUPABASE_SERVICE_ROLE_KEY=<service-role-key-from-supabase-status>
```

**Para Supabase Cloud:**
```
SUPABASE_URL=https://<seu-project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key-from-dashboard>
```

> 💡 **Nota**: Você pode desenvolver sem Supabase local usando Supabase Cloud. Veja [docs/DEVELOPMENT_SETUP.md](../docs/DEVELOPMENT_SETUP.md) para detalhes.

## Seed Data

Add seed data to `seed.sql`. It runs automatically with `supabase db reset`.

## Useful Commands

- `supabase start` - Start local Supabase
- `supabase stop` - Stop local Supabase
- `supabase status` - Show status and connection details
- `supabase db reset` - Reset database and apply migrations + seed
- `supabase migration new <name>` - Create new migration
- `supabase gen types typescript --local` - Generate TypeScript types

