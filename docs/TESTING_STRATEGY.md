# 🧪 Estratégia de Testes - MVP Gonjiu

**Data:** Janeiro 2025  
**Status:** 🟡 Em Planejamento

---

## 🎯 Abordagem Recomendada

Para React Native/Expo, não usamos Cypress. Em vez disso, usamos uma combinação de ferramentas:

### 1. **Testes de API (Jest + Supertest)** ✅ Recomendado
- **Por quê:** API é Express/Node.js, fácil de testar
- **Cobertura:** Todas as rotas, validações, autenticação
- **Tempo:** 1-2 dias para setup + testes básicos

### 2. **Testes E2E Mobile (Maestro)** ✅ Recomendado
- **Por quê:** Moderno, fácil, funciona com Expo
- **Cobertura:** Fluxos completos (login, check-in, faturas)
- **Tempo:** 2-3 dias para setup + testes principais

### 3. **Testes Unitários (Jest + React Native Testing Library)** 🟡 Opcional
- **Por quê:** Testa componentes isolados
- **Cobertura:** Hooks, componentes, utils
- **Tempo:** 1 semana para cobertura completa

---

## 🚀 Implementação Recomendada

### Fase 1: Testes de API (Prioridade Alta)

**Ferramentas:**
- `jest` - Framework de testes
- `supertest` - Testar rotas Express
- `@types/jest`, `@types/supertest` - Types

**O que testar:**
- ✅ Autenticação (login, OTP, logout)
- ✅ Check-ins (criar, listar, validar)
- ✅ Faturas (listar, atualizar)
- ✅ Aulas (CRUD completo)
- ✅ Alunos (CRUD completo)
- ✅ Relatórios (dashboard, financial, attendance)

**Tempo:** 1-2 dias

---

### Fase 2: Testes E2E Mobile (Prioridade Alta)

**Ferramenta:** **Maestro** (recomendado) ou Detox

**Por que Maestro?**
- ✅ Mais fácil de usar (YAML simples)
- ✅ Funciona bem com Expo
- ✅ Não precisa build nativo
- ✅ Suporta iOS e Android
- ✅ Open source e ativo

**O que testar:**
- ✅ Fluxo completo como aluno (login → home → check-in → faturas)
- ✅ Fluxo completo como admin (dashboard → criar aluno → criar aula)
- ✅ Fluxo completo como guardian (selecionar aluno → ver faturas)
- ✅ Fluxo completo como professor (dashboard → criar aluno → relatórios)

**Tempo:** 2-3 dias

---

### Fase 3: Testes Unitários (Prioridade Baixa)

**Ferramentas:**
- `jest` - Framework
- `@testing-library/react-native` - Testar componentes
- `@testing-library/react-hooks` - Testar hooks

**O que testar:**
- ✅ Hooks customizados (`useAuth`, `useInvoices`, etc)
- ✅ Utils (formatação, validação)
- ✅ Componentes críticos

**Tempo:** 1 semana

---

## 📋 Setup Rápido

### 1. Testes de API

```bash
# Instalar dependências
cd apps/api
pnpm add -D jest @types/jest ts-jest supertest @types/supertest

# Criar jest.config.js
# Criar testes em src/__tests__/
```

### 2. Testes E2E Mobile (Maestro)

```bash
# Instalar Maestro
curl -Ls "https://get.maestro.mobile.dev" | bash

# Criar testes em .maestro/
# Executar: maestro test .maestro/
```

---

## 🎯 Próximos Passos

1. **Hoje (2h):** Setup testes de API
2. **Amanhã (3h):** Criar testes principais da API
3. **Esta semana (2-3 dias):** Setup Maestro + testes E2E básicos

---

**Recomendação:** Começar com testes de API (mais rápido e valioso), depois E2E mobile.

