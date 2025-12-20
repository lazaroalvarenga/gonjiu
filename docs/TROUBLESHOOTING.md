# Troubleshooting

## Supabase

### Erro ao aplicar migrations no Cloud: "permission denied to set parameter app.jwt_secret"

**Problema**: Ao rodar `supabase db push`, aparece erro sobre `app.jwt_secret`.

**Solução**: 
- A migration já está corrigida (a linha está comentada)
- Se ainda aparecer o erro, a migration deve continuar normalmente
- Essa configuração é apenas para local e é gerenciada automaticamente no Cloud

**Se o erro persistir:**
1. Verifique se a migration `20240101000001_initial_schema.sql` tem a linha comentada:
   ```sql
   -- ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';
   ```
2. Se não estiver comentada, comente-a e tente novamente

### `supabase db reset` demora muito sem feedback

**Problema**: O comando `supabase db reset` pode demorar 30-60 segundos sem mostrar progresso.

**Por que acontece:**
- Para e recria containers Docker
- Aplica todas as migrations
- Executa seed
- Reinicia todos os serviços

**Soluções:**

1. **Usar `supabase migration up` (mais rápido)**
   ```bash
   # Apenas aplica migrations pendentes, não reseta tudo
   supabase migration up
   ```

2. **Monitorar logs em outro terminal**
   ```bash
   # Terminal 1: Roda o reset
   supabase db reset
   
   # Terminal 2: Monitora logs
   docker logs supabase_db_gonjiu -f
   ```

3. **Usar script com feedback** (se disponível)
   ```bash
   cd supabase
   ./scripts/reset-with-feedback.sh
   ```

4. **Reset manual passo a passo**
   ```bash
   supabase stop
   supabase start
   # Aguardar 5-10 segundos
   supabase migration up
   # Executar seed manualmente se necessário
   ```

### Supabase não inicia

**Sintomas:**
- `supabase start` falha
- Erros de Docker

**Soluções:**

1. **Verificar Docker**
   ```bash
   docker ps
   docker --version
   ```

2. **Limpar containers antigos**
   ```bash
   docker ps -a | grep supabase
   docker rm -f $(docker ps -a | grep supabase | awk '{print $1}')
   ```

3. **Reiniciar Docker Desktop**
   - Fechar e abrir Docker Desktop
   - Tentar novamente: `supabase start`

4. **Verificar portas**
   ```bash
   # Verificar se portas estão em uso
   lsof -i :54321  # API
   lsof -i :54322  # DB
   lsof -i :54323  # Studio
   ```

### Erro ao aplicar migrations

**Sintomas:**
- Erro de sintaxe SQL
- Erro de constraint
- Tabela já existe
- "relation does not exist" ao criar perfil

**Soluções:**

1. **Verificar se migrations foram aplicadas (Cloud)**
   ```bash
   supabase db remote status
   ```

2. **Aplicar migrations novamente**
   ```bash
   supabase db push
   ```

3. **Verificar tabelas no Dashboard**
   ```sql
   SELECT table_name 
   FROM information_schema.tables 
   WHERE table_schema = 'public';
   ```

4. **Verificar sintaxe SQL (Local)**
   ```bash
   # Testar migration individual
   supabase db execute -f migrations/20240101000001_initial_schema.sql
   ```

5. **Ver logs detalhados**
   ```bash
   # Cloud
   supabase db push --debug
   
   # Local
   docker logs supabase_db_gonjiu
   ```

6. **Resetar completamente (Local)**
   ```bash
   supabase stop
   supabase start
   supabase db reset
   ```

**Veja também**: [docs/CLOUD_SETUP_TROUBLESHOOTING.md](./CLOUD_SETUP_TROUBLESHOOTING.md) para problemas específicos do Cloud.

## Dependências

### Erro ao instalar com pnpm

**Sintomas:**
- `pnpm install` falha
- Erros de workspace

**Soluções:**

1. **Limpar e reinstalar**
   ```bash
   rm -rf node_modules
   rm pnpm-lock.yaml
   pnpm install
   ```

2. **Verificar versão do pnpm**
   ```bash
   pnpm --version  # Deve ser >= 8.0.0
   ```

3. **Usar corepack**
   ```bash
   corepack enable
   corepack prepare pnpm@8.15.0 --activate
   ```

## TypeScript

### Erros de tipo após gerar tipos do Supabase

**Sintomas:**
- Tipos não encontrados
- Conflitos de tipo

**Soluções:**

1. **Regenerar tipos**
   ```bash
   supabase gen types typescript --local > packages/supabase/src/database.types.ts
   ```

2. **Rebuild packages**
   ```bash
   pnpm build
   ```

3. **Limpar cache do TypeScript**
   ```bash
   rm -rf node_modules/.cache
   pnpm typecheck
   ```

## API

### API não inicia

**Sintomas:**
- `pnpm dev:api` falha
- Erro de conexão com Supabase

**Soluções:**

1. **Verificar variáveis de ambiente**
   ```bash
   cd apps/api
   cat .env.local
   # Verificar SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY
   ```

2. **Verificar se Supabase está rodando**
   ```bash
   supabase status
   ```

3. **Verificar porta**
   ```bash
   lsof -i :3001
   ```

## Mobile

### Expo não inicia

**Sintomas:**
- `pnpm dev:mobile` falha
- Erro de Metro bundler

**Soluções:**

1. **Limpar cache do Expo**
   ```bash
   cd apps/mobile
   rm -rf .expo
   rm -rf node_modules
   pnpm install
   ```

2. **Resetar Metro bundler**
   ```bash
   pnpm dev:mobile --clear
   ```

3. **Verificar variáveis de ambiente**
   ```bash
   cat .env.local
   # Verificar EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY
   ```

## Worker

### Jobs não executam

**Sintomas:**
- `pnpm dev:worker` falha
- Erro de conexão

**Soluções:**

1. **Verificar variáveis de ambiente**
   ```bash
   cd apps/worker
   cat .env.local
   ```

2. **Testar job individual**
   ```bash
   # Modificar temporariamente jobs/index.ts para rodar apenas um job
   ```

## Performance

### Builds lentos

**Soluções:**

1. **Usar cache do Turbo**
   ```bash
   # Turbo já usa cache por padrão
   # Limpar cache se necessário
   rm -rf .turbo
   ```

2. **Build apenas o necessário**
   ```bash
   # Build apenas um package
   pnpm --filter @gonjiu/types build
   ```

## Links Úteis

- [Supabase CLI Docs](https://supabase.com/docs/guides/cli)
- [Turborepo Docs](https://turbo.build/repo/docs)
- [Expo Troubleshooting](https://docs.expo.dev/troubleshooting/clear-cache/)

