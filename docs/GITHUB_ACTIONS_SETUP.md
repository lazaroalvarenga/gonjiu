# 🚀 Setup GitHub Actions para Worker Jobs

**Data:** Janeiro 2025  
**Status:** ✅ Workflow criado e pronto para uso

---

## 📋 Pré-requisitos

1. Repositório no GitHub
2. Acesso de administrador ao repositório
3. Credenciais do Supabase

---

## 🔧 Configuração

### Passo 1: Adicionar Secrets

1. Vá para o repositório no GitHub
2. Clique em **Settings** → **Secrets and variables** → **Actions**
3. Clique em **New repository secret**
4. Adicione os seguintes secrets:

#### `SUPABASE_URL`
- **Nome:** `SUPABASE_URL`
- **Valor:** URL do seu projeto Supabase
  - Exemplo: `https://sueeuemnhrlawzekbygy.supabase.co`

#### `SUPABASE_SERVICE_ROLE_KEY`
- **Nome:** `SUPABASE_SERVICE_ROLE_KEY`
- **Valor:** Service role key do Supabase
  - ⚠️ **IMPORTANTE:** Esta é uma chave sensível! Nunca exponha no código.
  - Encontre em: Supabase Dashboard → Settings → API → Service role key

---

### Passo 2: Verificar Workflow

O workflow já está criado em `.github/workflows/worker-jobs.yml`.

**Horários agendados:**
- **Diário às 2h UTC** (23h BRT): `generate-invoices` e `mark-overdue-invoices`
- **Semanal domingo 23h UTC** (20h BRT): `create-class-occurrences`
- **Mensal dia 1 às 3h UTC** (00h BRT): `cleanup-old-data`

---

### Passo 3: Testar Execução Manual

1. Vá para **Actions** no GitHub
2. Selecione **Worker Jobs**
3. Clique em **Run workflow**
4. Selecione a branch (geralmente `main` ou `master`)
5. Clique em **Run workflow**

Aguarde alguns minutos e verifique os logs para confirmar que os jobs executaram com sucesso.

---

## 📅 Horários e Fuso Horário

Os horários estão configurados em **UTC**. Para converter para BRT (Brasil):

| UTC | BRT (Horário Padrão) | BRT (Horário de Verão) |
|-----|---------------------|------------------------|
| 02:00 | 23:00 (dia anterior) | 22:00 (dia anterior) |
| 23:00 | 20:00 | 19:00 |
| 03:00 | 00:00 | 23:00 (dia anterior) |

**Nota:** Durante o horário de verão brasileiro (outubro a fevereiro), subtraia 1 hora.

---

## 🔍 Monitoramento

### Ver Execuções

1. Vá para **Actions** no GitHub
2. Clique em **Worker Jobs**
3. Veja o histórico de execuções

### Ver Logs

1. Clique em uma execução específica
2. Expanda **Run worker jobs**
3. Veja os logs de cada job

### Alertas

O GitHub Actions envia notificações por email quando:
- Um workflow falha
- Um workflow é cancelado

Você pode configurar notificações adicionais em:
- Settings → Notifications → Actions

---

## 🐛 Troubleshooting

### Workflow não executa

**Problema:** O workflow não está sendo executado automaticamente.

**Soluções:**
1. Verifique se o repositório está ativo (não arquivado)
2. Verifique se o workflow está no branch correto (geralmente `main` ou `master`)
3. Verifique se os schedules estão corretos (formato cron)
4. GitHub Actions pode ter atrasos de até 10 minutos

### Erro: "Missing Supabase configuration"

**Problema:** Jobs falham com erro de configuração.

**Soluções:**
1. Verifique se os secrets estão configurados corretamente
2. Verifique se os nomes dos secrets estão exatos (case-sensitive)
3. Verifique se os valores dos secrets estão corretos

### Erro: "Failed to fetch classes"

**Problema:** Job `create-class-occurrences` falha.

**Soluções:**
1. Verifique se há aulas ativas no banco de dados
2. Verifique se a `SUPABASE_SERVICE_ROLE_KEY` tem permissões corretas
3. Verifique os logs detalhados no GitHub Actions

### Jobs executam mas não criam dados

**Problema:** Jobs executam sem erros mas não criam dados.

**Soluções:**
1. Verifique os logs para ver quantos itens foram criados/pulados
2. Verifique se os dados já existem (jobs são idempotentes)
3. Verifique se há dados válidos no banco (ex: aulas ativas, assinaturas ativas)

---

## 🔒 Segurança

### Secrets

- ✅ Secrets são criptografados pelo GitHub
- ✅ Secrets não aparecem nos logs
- ✅ Apenas usuários com permissão podem ver/editar secrets
- ⚠️ **NUNCA** commite secrets no código

### Permissões

O workflow usa `SUPABASE_SERVICE_ROLE_KEY` que tem acesso total ao banco. Isso é necessário porque:
- Jobs precisam criar/atualizar dados
- Jobs rodam fora do contexto de usuário autenticado

**Recomendações:**
- Use service role key apenas em ambientes seguros (GitHub Actions, servidores)
- Nunca exponha service role key no frontend
- Rotacione a chave periodicamente

---

## 📊 Métricas

### Ver Estatísticas

GitHub Actions fornece métricas básicas:
- Número de execuções
- Taxa de sucesso/falha
- Tempo médio de execução

Para métricas mais detalhadas, você pode:
1. Adicionar logging estruturado nos jobs
2. Enviar métricas para um serviço de monitoramento (ex: Datadog, New Relic)
3. Criar um dashboard customizado

---

## 🔄 Atualizar Horários

Para alterar os horários dos jobs:

1. Edite `.github/workflows/worker-jobs.yml`
2. Modifique os valores em `schedule.cron`
3. Faça commit e push

**Formato Cron:**
```
┌───────────── minuto (0 - 59)
│ ┌───────────── hora (0 - 23)
│ │ ┌───────────── dia do mês (1 - 31)
│ │ │ ┌───────────── mês (1 - 12)
│ │ │ │ ┌───────────── dia da semana (0 - 6) (0 = domingo)
│ │ │ │ │
* * * * *
```

**Exemplos:**
- `0 2 * * *` - Todo dia às 2h UTC
- `0 23 * * 0` - Todo domingo às 23h UTC
- `0 3 1 * *` - Todo dia 1 do mês às 3h UTC

---

## ✅ Checklist

- [ ] Secrets configurados no GitHub (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`)
- [ ] Workflow criado (`.github/workflows/worker-jobs.yml`)
- [ ] Teste manual executado com sucesso
- [ ] Logs verificados
- [ ] Notificações configuradas (opcional)
- [ ] Documentação atualizada

---

**Última atualização:** Janeiro 2025

