# 🧪 Guia de Setup de Testes - MVP Gonjiu

**Data:** Janeiro 2025

---

## 🎯 Estratégia de Testes

Para automatizar os testes manuais, usamos uma combinação de ferramentas:

1. **Testes de API** → Jest + Supertest
2. **Testes E2E Mobile** → Maestro (recomendado) ou Detox
3. **Testes Unitários** → Jest + React Native Testing Library (opcional)

---

## 📦 1. Testes de API (Jest + Supertest)

### Setup

```bash
cd apps/api
pnpm add -D jest @types/jest ts-jest supertest @types/supertest
```

### Estrutura

```
apps/api/src/
├── __tests__/
│   ├── setup.ts                    # Configuração global
│   └── routes/
│       ├── auth.test.ts           # Testes de autenticação
│       ├── check-ins.test.ts      # Testes de check-ins
│       ├── invoices.test.ts       # Testes de faturas
│       └── reports.test.ts        # Testes de relatórios
├── app.ts                          # App Express exportado
└── index.ts                        # Server (importa app)
```

### Executar

```bash
# Todos os testes
cd apps/api
pnpm test

# Watch mode
pnpm test:watch

# Com coverage
pnpm test:coverage
```

### Exemplo de Teste

```typescript
import request from 'supertest';
import { app } from '../../app';

describe('POST /auth/send-otp', () => {
  it('should return success for valid email', async () => {
    const response = await request(app)
      .post('/auth/send-otp')
      .send({ email: 'test@example.com' })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
  });
});
```

---

## 📱 2. Testes E2E Mobile (Maestro)

### Por que Maestro?

- ✅ Mais fácil que Detox (YAML simples)
- ✅ Funciona bem com Expo
- ✅ Não precisa build nativo para começar
- ✅ Suporta iOS e Android
- ✅ Open source e ativo

### Instalação

```bash
# macOS/Linux
curl -Ls "https://get.maestro.mobile.dev" | bash

# Ou via Homebrew (macOS)
brew tap mobile-dev-inc/tap
brew install maestro
```

### Estrutura

```
.maestro/
├── flows/
│   ├── student-flow.yaml      # Fluxo completo como aluno
│   ├── admin-flow.yaml        # Fluxo completo como admin
│   ├── guardian-flow.yaml     # Fluxo completo como guardian
│   └── professor-flow.yaml    # Fluxo completo como professor
└── README.md
```

### Executar

```bash
# Executar todos os testes
maestro test .maestro/flows/

# Executar teste específico
maestro test .maestro/flows/student-flow.yaml

# Com relatório
maestro test .maestro/flows/ --format junit --output results.xml
```

### Exemplo de Teste (student-flow.yaml)

```yaml
appId: com.gonjiu.mobile
---
# Fluxo completo como aluno
- launchApp
- tapOn: "Email"
- inputText: "lazaro+aluno@gonjiu.com"
- tapOn: "Continuar"
- assertVisible: "Código de acesso"
- inputText: "123456" # OTP code
- tapOn: "Entrar"
- assertVisible: "Home"
- assertVisible: "Próxima aula"
- tapOn: "Faturas"
- assertVisible: "Faturas"
```

---

## 🧩 3. Testes Unitários (Opcional)

### Setup

```bash
cd apps/mobile
pnpm add -D jest @testing-library/react-native @testing-library/react-hooks
```

### Executar

```bash
cd apps/mobile
pnpm test
```

---

## 🎯 Próximos Passos

### Hoje (2h)
1. ✅ Setup testes de API
2. ✅ Criar testes básicos (auth, check-ins, invoices)

### Amanhã (3h)
3. ⏳ Completar testes de API (todas as rotas principais)
4. ⏳ Setup Maestro
5. ⏳ Criar testes E2E básicos (student, admin)

### Esta Semana (2-3 dias)
6. ⏳ Completar testes E2E (guardian, professor)
7. ⏳ Integrar no CI/CD (GitHub Actions)

---

## 📊 Cobertura de Testes

### API (Prioridade Alta)
- [x] Autenticação (send-otp, verify-otp, me)
- [x] Check-ins (create, list, validate)
- [x] Faturas (list, get, update)
- [ ] Aulas (CRUD completo)
- [ ] Alunos (CRUD completo)
- [ ] Relatórios (dashboard, attendance)

### E2E Mobile (Prioridade Alta)
- [ ] Fluxo completo como aluno
- [ ] Fluxo completo como admin
- [ ] Fluxo completo como guardian
- [ ] Fluxo completo como professor

### Unitários (Prioridade Baixa)
- [ ] Hooks customizados
- [ ] Utils
- [ ] Componentes críticos

---

## 🔧 Configuração CI/CD

### GitHub Actions

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test-api:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
      - run: pnpm install
      - run: cd apps/api && pnpm test

  test-e2e:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - run: brew install maestro
      - run: maestro test .maestro/flows/
```

---

## 📚 Recursos

- [Maestro Docs](https://maestro.mobile.dev/)
- [Jest Docs](https://jestjs.io/)
- [Supertest Docs](https://github.com/visionmedia/supertest)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)

---

**Última atualização:** Janeiro 2025

