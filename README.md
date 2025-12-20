# Gonjiu Monorepo

Monorepo para o produto Gonjiu, configurado com pnpm workspaces e Turborepo.

## 🚀 Quick Start

### Pré-requisitos

- Node.js >= 18
- pnpm >= 8
- Supabase CLI (para desenvolvimento local)

```bash
# Instalar Supabase CLI
brew install supabase/tap/supabase
# ou
npm install -g supabase
```

### Instalação

```bash
# Instalar dependências
pnpm install
```

### Configuração

**Escolha uma opção:**

#### Opção 1: Supabase Local (Recomendado) ✅
```bash
cd supabase
supabase start
supabase status  # Copie as chaves
supabase db reset  # Aplica migrations + seed
```

**Senha do banco local:** `DxnDt3p76r9hNzGi` (veja [docs/DATABASE_CONNECTION.md](./docs/DATABASE_CONNECTION.md))

#### Opção 2: Supabase Cloud ☁️
```bash
# 1. Linkar projeto existente
cd supabase
supabase link --project-ref sueeuemnhrlawzekbygy
supabase db push  # Aplica migrations
```

**Credenciais:**
- URL: `https://sueeuemnhrlawzekbygy.supabase.co`
- Anon Key (Publishable): `sb_publishable_HSJLhmTvOry4G4UUZX93rg_lnLMozwq`
  - ✅ Segura para cliente (mobile/web)
- Service Role Key (Secret): `sb_secret_C5-5967rqk2lILEmkmGO_w_1yOs7XX9`
  - ⚠️ **NUNCA** exponha no cliente
  - ✅ Use apenas em API/Worker (servidor)

Veja [docs/QUICK_START_CLOUD.md](./docs/QUICK_START_CLOUD.md) para setup completo.
> 💡 **Dica**: Use `env.cloud.example` na raiz do projeto como template para configurar variáveis de ambiente.

**Depois, configure variáveis de ambiente em todos os apps:**
- `apps/mobile/.env.local`
- `apps/api/.env.local`
- `apps/worker/.env.local`

Veja [docs/DEVELOPMENT_SETUP.md](./docs/DEVELOPMENT_SETUP.md) e [docs/DATABASE_CONNECTION.md](./docs/DATABASE_CONNECTION.md) para detalhes completos.

## 📦 Estrutura

```
gonjiu/
├── apps/
│   ├── mobile/          # Expo app (React Native + Web)
│   ├── api/             # Express API server
│   └── worker/          # Background jobs runner
├── packages/
│   ├── config/          # Shared configs (eslint, prettier, tsconfig)
│   ├── types/           # Zod schemas e tipos compartilhados
│   ├── supabase/        # Supabase client e tipos
│   └── ui/              # Componentes React Native compartilhados
├── supabase/            # Supabase local (migrations, seed, config)
└── .github/workflows/    # CI/CD
```

## 🛠️ Comandos

### Desenvolvimento

```bash
# Rodar tudo (mobile, api, worker)
pnpm dev

# Rodar apenas mobile
pnpm dev:mobile

# Rodar apenas API
pnpm dev:api

# Rodar apenas worker
pnpm dev:worker
```

### Qualidade de Código

```bash
# Lint
pnpm lint

# Formatar código
pnpm format

# Type check
pnpm typecheck

# Testes
pnpm test
```

### Build

```bash
# Build de tudo
pnpm build
```

### Supabase Local

```bash
# Iniciar Supabase local
cd supabase
supabase start

# Ver status e chaves
supabase status

# Parar Supabase
supabase stop

# Resetar DB (aplica migrations + seed)
supabase db reset

# Criar nova migration
supabase migration new <nome>

# Gerar tipos TypeScript
supabase gen types typescript --local > ../packages/supabase/src/database.types.ts
```

## 📱 Apps

### Mobile (Expo)

- **Desenvolvimento**: `pnpm dev:mobile` ou `cd apps/mobile && pnpm dev`
- **Web**: `cd apps/mobile && pnpm dev:web`
- **iOS**: `cd apps/mobile && pnpm ios`
- **Android**: `cd apps/mobile && pnpm android`

Rotas configuradas:
- `/login` - Tela de login
- `/(student)/home` - Home do estudante
- `/(admin)/dashboard` - Dashboard admin

### API (Express)

- **Desenvolvimento**: `pnpm dev:api` ou `cd apps/api && pnpm dev`
- **Porta padrão**: `3001`
- **Healthcheck**: `GET http://localhost:3001/health`

### Worker

- **Desenvolvimento**: `pnpm dev:worker` ou `cd apps/worker && pnpm dev`
- Executa todos os jobs uma vez
- Para produção, rodar via scheduler (GitHub Actions, cron, etc.)

## 🔐 Segurança

### Variáveis de Ambiente

- **Mobile**: Use apenas `EXPO_PUBLIC_SUPABASE_ANON_KEY` (chave pública, segura para cliente)
- **API/Worker**: Use `SUPABASE_SERVICE_ROLE_KEY` (chave privada, apenas servidor)
- **Nunca** commite arquivos `.env` ou `.env.local` com chaves reais

### Supabase Keys

- **Anon Key**: Pode ser exposta no cliente (mobile/web)
- **Service Role Key**: Apenas no servidor (API/Worker), nunca no cliente

## 🧩 Packages

### @gonjiu/config

Configurações compartilhadas:
- ESLint (base, node, expo)
- Prettier
- TypeScript (base, node, expo)

### @gonjiu/types

Schemas Zod e tipos TypeScript inferidos:
- `LoginPayload`
- `HealthResponse`
- Adicione mais conforme necessário

### @gonjiu/supabase

Cliente Supabase e tipos:
- `createBrowserClient()` - Para mobile/web
- `createServerClient()` - Para API/Worker
- Tipos gerados do banco

### @gonjiu/ui

Componentes React Native compartilhados baseados em **Base Web (Uber)**:
- `Screen`
- `Stack`
- `Text`
- `Button`

> **⚠️ Importante**: Todos os componentes seguem os padrões do Base Web. Veja [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) para mais detalhes.

## 🔄 CI/CD

O pipeline CI roda automaticamente em push/PR:
- Lint
- Type check
- Testes

Ver `.github/workflows/ci.yml` para detalhes.

## 📝 Próximos Passos

### Setup Inicial (Primeira vez)
1. Configure suas variáveis de ambiente
2. Inicie o Supabase local: `cd supabase && supabase start`
3. Aplique as migrations: `supabase db reset` (aplica migrations + seed)
4. Gere os tipos do Supabase: `supabase gen types typescript --local > packages/supabase/src/database.types.ts`
5. Crie um usuário admin via Supabase Studio (http://localhost:54323)
6. Crie o perfil correspondente na tabela `profiles`
7. Comece a desenvolver!

### Roadmap Completo
Veja [docs/NEXT_STEPS.md](./docs/NEXT_STEPS.md) para o roadmap detalhado de implementação.

**Status atual**: [docs/IMPLEMENTATION_STATUS.md](./docs/IMPLEMENTATION_STATUS.md)

### Design e UX
- **Proposta de Autenticação**: [docs/AUTHENTICATION_PROPOSAL.md](./docs/AUTHENTICATION_PROPOSAL.md) - Análise de mercado e proposta técnica completa
- **Wireframes**: [docs/AUTHENTICATION_WIREFRAMES.md](./docs/AUTHENTICATION_WIREFRAMES.md) - Wireframes detalhados do fluxo de autenticação

## 🐛 Troubleshooting

### `supabase db reset` demora sem feedback

O comando pode demorar 30-60s porque recria tudo do zero. Alternativas:

```bash
# Opção 1: Apenas aplicar migrations pendentes (mais rápido)
supabase migration up

# Opção 2: Monitorar logs em outro terminal
docker logs supabase_db_gonjiu -f
```

Veja [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md) para mais soluções.

### Erro de dependências

```bash
# Limpar e reinstalar
pnpm clean
pnpm install
```

### Supabase não inicia

```bash
# Verificar Docker
docker ps

# Resetar Supabase
supabase stop
supabase start
```

### Erros de TypeScript

```bash
# Verificar tipos
pnpm typecheck

# Rebuild packages
pnpm build
```

**Mais ajuda**: Veja [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md) para troubleshooting completo.

## 🎨 Design System

**Base Web (Uber)** é a referência absoluta de design e UX para este projeto.

> **Regra fundamental**: Todo conteúdo da Uber sobre UX e design é lei neste projeto.

- [📖 Guia de Design System](./docs/DESIGN_SYSTEM.md) - Documentação completa
- [Base Web Documentation](https://baseweb.design/)
- [Uber Design Principles](https://www.uber.com/newsroom/design-principles/)

## 📚 Documentação Adicional

- [PRD MVP](./docs/prd-gonjiu-mvp.md) - Product Requirements Document
- [Design System](./docs/DESIGN_SYSTEM.md) - Guia de design e UX
- [Database Schema](./docs/DATABASE_SCHEMA.md) - Modelo de dados e diagrama ER
- [Database Connection](./docs/DATABASE_CONNECTION.md) - Connection strings e senhas
- [Quick Start Cloud](./docs/QUICK_START_CLOUD.md) - Setup rápido com Supabase Cloud
- [Architecture Decisions](./docs/ARCHITECTURE_DECISIONS.md) - Decisões de arquitetura (Data API vs Connection String)
- [Performance Optimization](./docs/PERFORMANCE_OPTIMIZATION.md) - Otimizações e benchmarks
- [Development Setup](./docs/DEVELOPMENT_SETUP.md) - Setup com Supabase Local ou Cloud
- [Implementation Status](./docs/IMPLEMENTATION_STATUS.md) - Status da implementação
- [Next Steps](./docs/NEXT_STEPS.md) - Roadmap de implementação
- [Authentication Proposal](./docs/AUTHENTICATION_PROPOSAL.md) - Proposta técnica de autenticação (análise de mercado + design)
- [Authentication Uber-Like](./docs/AUTHENTICATION_UBER_LIKE.md) - Experiência estilo Uber com telefone/SMS
- [Authentication Wireframes](./docs/AUTHENTICATION_WIREFRAMES.md) - Wireframes detalhados do fluxo de autenticação
- [Troubleshooting](./docs/TROUBLESHOOTING.md) - Solução de problemas comuns
- [Mobile README](./apps/mobile/README.md)
- [API README](./apps/api/README.md)
- [Worker README](./apps/worker/README.md)
- [Supabase README](./supabase/README.md)

