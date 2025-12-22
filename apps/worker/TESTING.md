# 🧪 Guia de Testes dos Jobs

**Data:** Janeiro 2025  
**Status:** ✅ Script de teste criado

---

## 🚀 Testes Locais

### Pré-requisitos

1. **Variáveis de ambiente configuradas:**
   - Crie um arquivo `.env.local` na raiz do projeto `apps/worker/`
   - Adicione:
     ```env
     SUPABASE_URL=https://seu-projeto.supabase.co
     SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
     ```

2. **Dependências instaladas:**
   ```bash
   pnpm install
   ```

---

## 📋 Como Testar

### 1. Listar Jobs Disponíveis

```bash
cd apps/worker
pnpm test:job list
```

**Saída:**
```
📋 Jobs disponíveis:

  - generate-invoices
  - mark-overdue-invoices
  - create-class-occurrences
  - cleanup-old-data
  - ping
  - all (executa todos)
  - list (lista jobs disponíveis)
```

---

### 2. Testar Job Específico

```bash
# Testar geração de faturas
pnpm test:job generate-invoices

# Testar criação de ocorrências
pnpm test:job create-class-occurrences

# Testar marcação de faturas vencidas
pnpm test:job mark-overdue-invoices

# Testar limpeza de dados
pnpm test:job cleanup-old-data

# Testar ping
pnpm test:job ping
```

---

### 3. Testar Todos os Jobs

```bash
pnpm test:job all
```

Isso executa todos os jobs na ordem:
1. `generate-invoices`
2. `mark-overdue-invoices`
3. `create-class-occurrences`
4. `cleanup-old-data`
5. `ping`

---

## 🔍 O que o Script Faz

1. **Valida variáveis de ambiente:**
   - Verifica se `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` estão configuradas
   - Mostra erro claro se faltar alguma

2. **Executa o job:**
   - Roda o job especificado
   - Mostra logs detalhados
   - Captura erros

3. **Relatório:**
   - Mostra sucesso ou erro
   - Exibe stack trace em caso de erro

---

## 📊 Exemplo de Saída

### Sucesso

```
🧪 Testando Jobs do Worker

⏰ 2025-01-22T10:30:00.000Z

✅ Variáveis de ambiente configuradas
   SUPABASE_URL: https://sueeuemnhrlawzekbygy...
   SUPABASE_SERVICE_ROLE_KEY: sb_secret_C5-5967rqk2l...

📦 Executando job: create-class-occurrences

📅 Starting class occurrences creation job...
📚 Found 3 active classes
✅ Created occurrence for class "Jiu-Jitsu Iniciante" on 2025-01-27
✅ Created occurrence for class "Jiu-Jitsu Avançado" on 2025-01-28
✅ Class occurrences creation complete: 2 created, 0 skipped, 0 errors

✅ Job "create-class-occurrences" concluído com sucesso!

✅ Todos os testes concluídos!
```

### Erro

```
🧪 Testando Jobs do Worker

⏰ 2025-01-22T10:30:00.000Z

❌ Erro: Variáveis de ambiente não configuradas!

Configure no arquivo .env.local:
  SUPABASE_URL=...
  SUPABASE_SERVICE_ROLE_KEY=...
```

---

## 🐛 Troubleshooting

### Erro: "Variáveis de ambiente não configuradas"

**Solução:**
1. Crie `.env.local` em `apps/worker/`
2. Adicione as variáveis necessárias
3. Verifique se os valores estão corretos

### Erro: "Job não encontrado"

**Solução:**
- Use `pnpm test:job list` para ver jobs disponíveis
- Verifique se o nome do job está correto (case-sensitive)

### Erro: "Failed to fetch classes"

**Solução:**
- Verifique se há aulas ativas no banco
- Verifique se a `SUPABASE_SERVICE_ROLE_KEY` tem permissões corretas
- Verifique se a URL do Supabase está correta

### Erro: "Missing Supabase configuration"

**Solução:**
- Verifique se `.env.local` existe e está no diretório correto
- Verifique se as variáveis estão escritas corretamente (sem espaços extras)
- Reinicie o terminal após criar/editar `.env.local`

---

## 🔄 Workflow Recomendado

### Antes de Fazer Deploy

1. **Testar localmente:**
   ```bash
   pnpm test:job all
   ```

2. **Verificar logs:**
   - Confirme que os jobs executaram sem erros
   - Verifique se os dados foram criados/atualizados corretamente

3. **Testar job específico se necessário:**
   ```bash
   pnpm test:job create-class-occurrences
   ```

4. **Fazer commit e push:**
   ```bash
   git add .
   git commit -m "feat: adiciona jobs do worker"
   git push
   ```

5. **Configurar secrets no GitHub:**
   - Vá em Settings → Secrets and variables → Actions
   - Adicione `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`

6. **Testar no GitHub Actions:**
   - Vá em Actions → Worker Jobs
   - Clique em "Run workflow"
   - Verifique os logs

---

## 📝 Notas

- O script usa `tsx` para executar TypeScript diretamente (sem build)
- Os jobs são idempotentes - podem ser executados múltiplas vezes sem problemas
- O script valida variáveis de ambiente antes de executar qualquer job
- Logs detalhados ajudam a identificar problemas rapidamente

---

## ✅ Checklist de Teste

Antes de fazer deploy, certifique-se de:

- [ ] Variáveis de ambiente configuradas (`.env.local`)
- [ ] Todos os jobs testados localmente (`pnpm test:job all`)
- [ ] Logs verificados (sem erros)
- [ ] Dados criados/atualizados corretamente no banco
- [ ] Secrets configurados no GitHub
- [ ] Workflow testado no GitHub Actions

---

**Última atualização:** Janeiro 2025

