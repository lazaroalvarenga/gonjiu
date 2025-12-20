# Status de Implementação

## ✅ Concluído

### Infraestrutura Base
- [x] Monorepo configurado (pnpm + Turborepo)
- [x] TypeScript em todos os pacotes
- [x] Configurações compartilhadas (ESLint, Prettier, TSConfig)
- [x] CI/CD básico (GitHub Actions)

### Banco de Dados
- [x] Migrations completas do schema
- [x] Row Level Security (RLS) implementado
- [x] Políticas de acesso por role (student, guardian, admin)
- [x] Índices para performance
- [x] Triggers para updated_at

### Packages
- [x] `@gonjiu/types` - Schemas Zod completos
- [x] `@gonjiu/supabase` - Client e helpers
- [x] `@gonjiu/ui` - Componentes básicos (Screen, Stack, Text, Button)
- [x] `@gonjiu/config` - Configurações compartilhadas

### API (apps/api)
- [x] Estrutura Express minimal
- [x] Middleware de autenticação
- [x] Rotas de autenticação (login, me)
- [x] Rotas de check-ins (create, list, validate)
- [x] Rotas de invoices (list, get, update)
- [x] Validação com Zod
- [x] CORS configurado

### Worker (apps/worker)
- [x] Runner de jobs
- [x] Job: `generate-invoices` - Gera faturas automaticamente
- [x] Job: `mark-overdue-invoices` - Marca faturas vencidas
- [x] Job: `ping` - Job de exemplo

### Mobile (apps/mobile)
- [x] Expo configurado
- [x] expo-router configurado
- [x] Rotas básicas (/login, /(student)/home, /(admin)/dashboard)
- [x] Integração com packages compartilhados

### Documentação
- [x] README principal
- [x] PRD MVP
- [x] Design System Guide (Base Web)
- [x] READMEs por app/package
- [x] Guia de contribuição

## 🚧 Em Desenvolvimento

### API (apps/api)
- [ ] Rotas de classes
- [ ] Rotas de subscriptions
- [ ] Rotas de products/prices
- [ ] Rotas de profiles (CRUD admin)
- [ ] Rotas de graduation history

### Mobile (apps/mobile)
- [ ] Tela de login funcional
- [ ] Integração com Supabase Auth
- [ ] Tela de check-in
- [ ] Tela de faturas
- [ ] Tela de progresso
- [ ] Seleção de aluno (para guardians)

### Worker (apps/worker)
- [ ] Job para criar class_occurrences (semanal)
- [ ] Job para limpeza de dados antigos

## 📋 Próximos Passos

1. **Autenticação Mobile**
   - Implementar login com Supabase Auth
   - Gerenciar sessão
   - Proteger rotas

2. **Telas Principais**
   - Home do aluno com check-in
   - Lista de faturas
   - Progresso/graduação
   - Dashboard admin

3. **Funcionalidades Admin**
   - CRUD de alunos
   - CRUD de planos/preços
   - CRUD de aulas
   - Gerenciar presenças
   - Quitar faturas

4. **Funcionalidades Guardian**
   - Seleção de aluno
   - Visualização de progresso
   - Confirmação de pagamento

5. **Testes**
   - Testes unitários
   - Testes de integração
   - Testes E2E

## 🔗 Links Úteis

- [PRD MVP](./prd-gonjiu-mvp.md)
- [Design System](./DESIGN_SYSTEM.md)
- [Estrutura do Projeto](../STRUCTURE.md)

