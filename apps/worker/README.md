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

## Jobs Disponíveis

### 1. `generate-invoices`
**Frequência:** Diária  
**Descrição:** Gera faturas automaticamente para assinaturas que chegaram ao fim do período.

### 2. `mark-overdue-invoices`
**Frequência:** Diária  
**Descrição:** Marca faturas vencidas como `overdue` e atualiza status das assinaturas.

### 3. `create-class-occurrences`
**Frequência:** Semanal (recomendado: domingo à noite)  
**Descrição:** Cria ocorrências de aulas para as próximas 4 semanas baseado nas aulas ativas.  
**Idempotente:** ✅ Sim - evita duplicatas

### 4. `cleanup-old-data`
**Frequência:** Mensal ou trimestral (opcional)  
**Descrição:** Job de limpeza para arquivar dados antigos (atualmente apenas relatório, sem deletar).  
**Idempotente:** ✅ Sim

### 5. `ping`
**Frequência:** Para testes  
**Descrição:** Job de exemplo/teste para verificar se o worker está funcionando.

## Running in Production

The worker is designed to be run on-demand or via a scheduler. You can:

- Run it manually: `pnpm start`
- Schedule it with GitHub Actions
- Use a cloud scheduler (e.g., AWS EventBridge, Google Cloud Scheduler)
- Run it as a cron job

### Exemplo de Agendamento (Cron)

```bash
# Diário às 2h da manhã (gerar faturas e marcar vencidas)
0 2 * * * cd /path/to/worker && pnpm start

# Semanal aos domingos às 23h (criar ocorrências de aulas)
0 23 * * 0 cd /path/to/worker && pnpm start

# Mensal no dia 1 às 3h (limpeza)
0 3 1 * * cd /path/to/worker && pnpm start
```

### Executar Jobs Individuais

**Opção 1: Script de Teste (Recomendado)**

```bash
# Listar jobs disponíveis
pnpm test:job list

# Testar job específico
pnpm test:job generate-invoices
pnpm test:job create-class-occurrences

# Testar todos os jobs
pnpm test:job all
```

**Opção 2: Modificar index.ts**

Você pode modificar temporariamente o `index.ts` para executar apenas um job específico.

**Ver:** `TESTING.md` para guia completo de testes.

