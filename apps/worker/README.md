# Gonjiu Worker

Background job runner for cron tasks and scheduled operations.

## Setup

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Configure your environment variables in `.env.local`

**Atual (Data API):**
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key

**Supabase Cloud (atual):**
- `SUPABASE_URL`: `https://sueeuemnhrlawzekbygy.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY`: `sb_secret_C5-5967rqk2lILEmkmGO_w_1yOs7XX9`
  - ⚠️ **NUNCA** exponha no cliente!

**Futuro (Connection String):**
- `DATABASE_URL`: PostgreSQL connection string
  - Local: `postgresql://postgres:DxnDt3p76r9hNzGi@localhost:54322/postgres`

> 💡 Veja [docs/DATABASE_CONNECTION.md](../../docs/DATABASE_CONNECTION.md) para detalhes.

## Development

```bash
pnpm dev
```

This runs all jobs once. For production, you'll typically run this via a scheduler (e.g., GitHub Actions, cron, or a cloud scheduler).

## Adding New Jobs

1. Create a new file in `src/jobs/`
2. Export a function that returns a Promise
3. Add it to the `jobs` array in `src/jobs/index.ts`

Example:

```typescript
// src/jobs/my-job.ts
export async function myJob() {
  // Your job logic here
}

// src/jobs/index.ts
import { myJob } from './my-job';

const jobs: Job[] = [
  // ... existing jobs
  {
    name: 'my-job',
    run: myJob,
  },
];
```

## Running in Production

The worker is designed to be run on-demand or via a scheduler. You can:

- Run it manually: `pnpm start`
- Schedule it with GitHub Actions
- Use a cloud scheduler (e.g., AWS EventBridge, Google Cloud Scheduler)
- Run it as a cron job

