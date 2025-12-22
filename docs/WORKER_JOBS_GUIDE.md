# 📋 Guia de Jobs do Worker - Gonjiu

**Data:** Janeiro 2025  
**Status:** ✅ Todos os jobs implementados

---

## 🎯 Visão Geral

O Worker é responsável por executar tarefas agendadas (cron jobs) que mantêm o sistema funcionando automaticamente.

---

## 📦 Jobs Disponíveis

### 1. `generate-invoices` ✅
**Frequência:** Diária (recomendado: 02:00 AM)  
**Prioridade:** 🔴 **ALTA**  
**Status:** ✅ Implementado

**O que faz:**
- Busca todas as assinaturas ativas que chegaram ao fim do período (`current_period_end <= hoje`)
- Cria uma nova fatura com status `open`
- Atualiza o período da assinatura para o próximo mês
- Calcula data de vencimento (7 dias após início do período)

**Idempotente:** ✅ Sim - verifica se fatura já existe antes de criar

**Arquivo:** `apps/worker/src/jobs/generate-invoices.ts`

---

### 2. `mark-overdue-invoices` ✅
**Frequência:** Diária (recomendado: 02:00 AM, após `generate-invoices`)  
**Prioridade:** 🔴 **ALTA**  
**Status:** ✅ Implementado

**O que faz:**
- Busca todas as faturas com status `open` e `due_date < hoje`
- Marca como `overdue`
- Atualiza status da assinatura para `past_due`

**Idempotente:** ✅ Sim - só atualiza se status for `open`

**Arquivo:** `apps/worker/src/jobs/mark-overdue-invoices.ts`

---

### 3. `create-class-occurrences` ✅
**Frequência:** Semanal (recomendado: Domingo 23:00)  
**Prioridade:** 🔴 **ALTA**  
**Status:** ✅ Implementado

**O que faz:**
- Busca todas as aulas ativas (`classes` com `active = true`)
- Para cada aula, calcula todas as datas nos próximos 28 dias que caem no `day_of_week`
- Cria `class_occurrence` se não existir (evita duplicatas)
- Garante que alunos sempre vejam aulas futuras

**Idempotente:** ✅ Sim - verifica se ocorrência já existe antes de criar

**Exemplo:**
- Aula de Segunda (day_of_week = 1)
- Job roda no domingo
- Cria ocorrências para todas as segundas dos próximos 28 dias

**Arquivo:** `apps/worker/src/jobs/create-class-occurrences.ts`

---

### 4. `cleanup-old-data` ✅
**Frequência:** Mensal ou Trimestral (opcional)  
**Prioridade:** 🟢 **BAIXA**  
**Status:** ✅ Implementado (apenas relatório, sem deletar)

**O que faz:**
- Conta check-ins antigos (> 2 anos)
- Conta ocorrências de aulas antigas (> 6 meses)
- **Atualmente:** Apenas relatório, não deleta dados
- **Futuro:** Pode ser configurado para arquivar/deletar

**Idempotente:** ✅ Sim

**Arquivo:** `apps/worker/src/jobs/cleanup-old-data.ts`

---

### 5. `ping` ✅
**Frequência:** Para testes  
**Prioridade:** 🟢 **BAIXA**  
**Status:** ✅ Implementado

**O que faz:**
- Job de teste/exemplo
- Verifica se o worker está funcionando

**Arquivo:** `apps/worker/src/jobs/ping.ts`

---

## 🚀 Como Executar

### Desenvolvimento

```bash
cd apps/worker
pnpm dev
```

Executa todos os jobs uma vez.

### Produção

```bash
cd apps/worker
pnpm build
pnpm start
```

---

## 📅 Agendamento Recomendado

### Opção 1: Cron (Linux/Mac)

```bash
# Editar crontab
crontab -e

# Adicionar:
# Diário às 2h da manhã (gerar faturas e marcar vencidas)
0 2 * * * cd /path/to/gonjiu/apps/worker && pnpm start

# Semanal aos domingos às 23h (criar ocorrências de aulas)
0 23 * * 0 cd /path/to/gonjiu/apps/worker && pnpm start

# Mensal no dia 1 às 3h (limpeza - opcional)
0 3 1 * * cd /path/to/gonjiu/apps/worker && pnpm start
```

### Opção 2: GitHub Actions ✅

**Status:** ✅ **Implementado**  
**Arquivo:** `.github/workflows/worker-jobs.yml`

O workflow já está criado! Veja `docs/GITHUB_ACTIONS_SETUP.md` para instruções de configuração.

**Horários agendados:**
- **Diário às 2h UTC** (23h BRT): `generate-invoices` e `mark-overdue-invoices`
- **Semanal domingo 23h UTC** (20h BRT): `create-class-occurrences`
- **Mensal dia 1 às 3h UTC** (00h BRT): `cleanup-old-data`

**Configuração necessária:**
1. Adicionar secrets no GitHub: `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`
2. Ver `docs/GITHUB_ACTIONS_SETUP.md` para detalhes

**Exemplo do workflow criado:**

```yaml
name: Worker Jobs

on:
  schedule:
    # Diário às 2h UTC (23h BRT)
    - cron: '0 2 * * *'
    # Semanal aos domingos às 23h UTC (20h BRT)
    - cron: '0 23 * * 0'
  workflow_dispatch: # Permite execução manual

jobs:
  run-jobs:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
        with:
          version: 8
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: 'pnpm'
      - run: pnpm install
      - run: cd apps/worker && pnpm build && pnpm start
        env:
          SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.SUPABASE_SERVICE_ROLE_KEY }}
```

### Opção 3: Cloud Scheduler

- **AWS EventBridge**
- **Google Cloud Scheduler**
- **Vercel Cron Jobs**
- **Supabase Edge Functions** (com agendamento)

---

## 🔧 Executar Jobs Individuais

Para testar um job específico, você pode modificar temporariamente `apps/worker/src/jobs/index.ts`:

```typescript
// Executar apenas create-class-occurrences
const jobs: Job[] = [
  {
    name: 'create-class-occurrences',
    run: createClassOccurrencesJob,
  },
];
```

Ou criar scripts separados em `package.json`:

```json
{
  "scripts": {
    "job:invoices": "tsx src/jobs/generate-invoices.ts",
    "job:occurrences": "tsx src/jobs/create-class-occurrences.ts"
  }
}
```

---

## ✅ Checklist de Setup

- [x] ✅ Job `generate-invoices` implementado
- [x] ✅ Job `mark-overdue-invoices` implementado
- [x] ✅ Job `create-class-occurrences` implementado
- [x] ✅ Job `cleanup-old-data` implementado
- [x] ✅ Job `ping` implementado
- [x] ✅ Todos os jobs registrados em `index.ts`
- [ ] ⏳ Agendamento configurado (cron/GitHub Actions/Cloud Scheduler)
- [ ] ⏳ Variáveis de ambiente configuradas em produção
- [ ] ⏳ Monitoramento/logs configurados

---

## 📊 Monitoramento

### Logs

Todos os jobs logam:
- ✅ Sucesso: `✅ Job completed`
- ❌ Erro: `❌ Job failed`
- 📊 Estatísticas: Quantidades criadas/puladas/erros

### Métricas Recomendadas

- Número de faturas geradas por execução
- Número de ocorrências criadas por execução
- Taxa de erro dos jobs
- Tempo de execução

---

## 🔍 Troubleshooting

### Job não executa
- Verificar variáveis de ambiente (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`)
- Verificar logs de erro
- Testar manualmente: `pnpm dev`

### Ocorrências não aparecem
- Verificar se aulas estão ativas (`active = true`)
- Verificar se `day_of_week` está correto (0-6)
- Executar job manualmente e verificar logs

### Faturas não são geradas
- Verificar se assinaturas têm `current_period_end <= hoje`
- Verificar se assinaturas estão `active`
- Verificar logs de erro

---

## 📝 Notas

- Todos os jobs são **idempotentes** - podem ser executados múltiplas vezes sem problemas
- Jobs não deletam dados (exceto `cleanup-old-data` quando configurado)
- Jobs são projetados para falhar graciosamente (um erro não para os outros)

---

**Última atualização:** Janeiro 2025

