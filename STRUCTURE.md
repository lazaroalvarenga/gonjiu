# Estrutura do Projeto

```
gonjiu/
├── .github/
│   └── workflows/
│       └── ci.yml                 # CI/CD pipeline
├── apps/
│   ├── api/                       # Express API server
│   │   ├── src/
│   │   │   ├── index.ts          # Server entry point
│   │   │   └── routes/
│   │   │       └── health.ts     # Health check route
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── .eslintrc.js
│   │   └── README.md
│   ├── mobile/                    # Expo app (React Native + Web)
│   │   ├── app/                   # expo-router routes
│   │   │   ├── _layout.tsx       # Root layout
│   │   │   ├── index.tsx         # Redirect to login
│   │   │   ├── login.tsx         # Login screen
│   │   │   ├── (student)/        # Student routes
│   │   │   │   ├── _layout.tsx
│   │   │   │   └── home.tsx
│   │   │   └── (admin)/           # Admin routes
│   │   │       ├── _layout.tsx
│   │   │       └── dashboard.tsx
│   │   ├── assets/                # App assets (icons, images)
│   │   ├── app.json               # Expo config
│   │   ├── babel.config.js
│   │   ├── metro.config.js
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── .eslintrc.js
│   │   └── README.md
│   └── worker/                    # Background jobs runner
│       ├── src/
│       │   ├── index.ts          # Worker entry point
│       │   └── jobs/
│       │       ├── index.ts       # Job registry
│       │       └── ping.ts        # Example job
│       ├── package.json
│       ├── tsconfig.json
│       ├── .eslintrc.js
│       └── README.md
├── packages/
│   ├── config/                    # Shared configurations
│   │   ├── eslint/
│   │   │   ├── base.js           # Base ESLint config
│   │   │   ├── node.js           # Node.js ESLint config
│   │   │   └── expo.js           # Expo/React Native ESLint config
│   │   ├── prettier/
│   │   │   └── index.js          # Prettier config
│   │   ├── tsconfig/
│   │   │   ├── base.json         # Base TypeScript config
│   │   │   ├── node.json         # Node.js TypeScript config
│   │   │   └── expo.json         # Expo TypeScript config
│   │   └── package.json
│   ├── supabase/                  # Supabase client & types
│   │   ├── src/
│   │   │   ├── index.ts          # Client factory functions
│   │   │   └── database.types.ts # Generated DB types
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .eslintrc.js
│   ├── types/                     # Shared Zod schemas & types
│   │   ├── src/
│   │   │   └── index.ts          # Schemas (LoginPayload, HealthResponse, etc.)
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .eslintrc.js
│   └── ui/                        # Shared React Native components
│       ├── src/
│       │   ├── index.ts          # Component exports
│       │   ├── Screen.tsx
│       │   ├── Stack.tsx
│       │   ├── Text.tsx
│       │   └── Button.tsx
│       ├── package.json
│       ├── tsconfig.json
│       ├── .eslintrc.js
│       └── README.md              # UI components documentation
├── docs/                          # Documentation
│   ├── prd-gonjiu-mvp.md         # Product Requirements Document
│   └── DESIGN_SYSTEM.md          # Base Web design system guide
├── supabase/                      # Supabase local config
│   ├── config.toml               # Supabase local configuration
│   ├── migrations/               # Database migrations
│   ├── seed.sql                  # Seed data
│   └── README.md
├── .gitignore
├── .prettierrc
├── .prettierignore
├── .editorconfig
├── .nvmrc                        # Node version
├── package.json                  # Root package.json
├── pnpm-workspace.yaml           # pnpm workspace config
├── turbo.json                    # Turborepo config
└── README.md                     # Main documentation
```

## Dependências entre Pacotes

```
apps/mobile
  ├── @gonjiu/ui
  ├── @gonjiu/supabase
  └── @gonjiu/types

apps/api
  ├── @gonjiu/supabase
  └── @gonjiu/types

apps/worker
  ├── @gonjiu/supabase
  └── @gonjiu/types

packages/*
  └── @gonjiu/config (devDependency)
```

## 🎨 Design System

**Base Web (Uber)** é a referência absoluta de design e UX.

- Todos os componentes em `packages/ui` seguem padrões do Base Web
- Consulte `docs/DESIGN_SYSTEM.md` para guia completo
- Regra fundamental: **Todo conteúdo da Uber sobre UX é lei**

### Links Importantes

- [Base Web Documentation](https://baseweb.design/)
- [Design System Guide](./docs/DESIGN_SYSTEM.md)
- [Uber Design Principles](https://www.uber.com/newsroom/design-principles/)

