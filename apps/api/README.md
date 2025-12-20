# Gonjiu API

Express minimal API server for internal endpoints, webhooks, and integrations.

## Setup

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Configure your environment variables in `.env.local`

## Development

```bash
pnpm dev
```

Server runs on `http://localhost:3001` by default.

## Environment Variables

**Atual (Data API):**
- `PORT`: Server port (default: 3001)
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (server-side only)

**Supabase Cloud (atual):**
- `SUPABASE_URL`: `https://sueeuemnhrlawzekbygy.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY`: `sb_secret_C5-5967rqk2lILEmkmGO_w_1yOs7XX9`
  - ⚠️ **NUNCA** exponha no cliente!

**Futuro (Connection String):**
- `DATABASE_URL`: PostgreSQL connection string
  - Local: `postgresql://postgres:DxnDt3p76r9hNzGi@localhost:54322/postgres`
  - Cloud: `postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres`

> 💡 Veja [docs/DATABASE_CONNECTION.md](../../docs/DATABASE_CONNECTION.md) para detalhes completos.

## Structure

- `src/index.ts`: Main server entry point
- `src/routes/`: Route handlers organized by module
- `src/middleware/`: Custom middleware (add as needed)
- `src/utils/`: Utility functions (add as needed)

## Adding New Routes

1. Create a new router in `src/routes/`
2. Import and use it in `src/index.ts`
3. Use Zod schemas from `@gonjiu/types` for validation

