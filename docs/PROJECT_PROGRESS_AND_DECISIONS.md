# 📊 Progresso do Projeto e Decisões Arquiteturais

**Última Atualização:** Janeiro 2025  
**Status Geral do MVP:** 🟢 **~62% Completo**

---

## 🎯 Visão Executiva

| Categoria | Progresso | Status |
|-----------|-----------|--------|
| **Infraestrutura** | 100% | ✅ Completo |
| **Autenticação** | 95% | 🟢 Quase Pronto |
| **API Backend** | 100% | ✅ Completo |
| **Mobile Frontend - Admin** | 60% | 🟡 Em Progresso |
| **Mobile Frontend - Student** | 45% | 🟡 Em Progresso |
| **Worker/Jobs** | 50% | 🟡 Parcial |
| **Documentação** | 85% | 🟢 Boa |

**Estimativa para MVP Completo:** 3-4 semanas (dependendo do time)

---

## 📋 Decisões Arquiteturais Principais

### 1. Autenticação: OTP-Only (Sem Senhas)

**Decisão:** Implementar autenticação exclusivamente via OTP (One-Time Password) por email.

**Contexto:**
- Inicialmente planejado sistema de senhas com "forgot password"
- Usuário solicitou simplificação para reduzir complexidade

**Implementação:**
- ✅ Tela de login com email (`apps/mobile/app/login.tsx`)
- ✅ Tela de OTP com 6 dígitos (`apps/mobile/app/login-otp.tsx`)
- ✅ API endpoints: `/auth/send-otp`, `/auth/verify-otp`
- ✅ Tabela `otp_codes` no banco de dados
- ✅ Integração com Resend para envio de emails
- ✅ Template de email customizado

**Benefícios:**
- ✅ UX mais simples (menos telas)
- ✅ Menos pontos de falha
- ✅ Melhor segurança (códigos temporários)
- ✅ Redução de código (~40% menos telas/funcionalidades)

**Trade-offs:**
- ⚠️ Dependência de email funcionando
- ⚠️ Códigos expiram em 10 minutos (pode ser ajustado)

**Data da Decisão:** Janeiro 2025

---

### 2. Session Persistence: Long-term (1 ano)

**Decisão:** Sessões de usuário persistem por até 1 ano.

**Implementação:**
- ✅ `jwt_expiry = 31536000` (1 ano em segundos) no Supabase
- ✅ `enable_refresh_token_rotation = false`
- ✅ Persistência local com `AsyncStorage`
- ✅ Verificação de sessão ao carregar app (`/auth/me`)

**Contexto:**
- Usuário solicitou "persistir o máximo possível, idealmente próximo de 1 ano"
- Importante para UX em apps móveis (não logar toda vez)

**Benefícios:**
- ✅ Melhor UX (usuário raramente precisa logar novamente)
- ✅ Menos fricção no uso diário

**Trade-offs:**
- ⚠️ Risco de segurança se dispositivo for comprometido
- ✅ Mitigado com logout funcional e invalidação no servidor

**Data da Decisão:** Janeiro 2025

---

### 3. Formulários: react-hook-form + Zod + Custom Hooks

**Decisão:** Padrão obrigatório para todos os formulários no mobile.

**Padrão Estabelecido:**
```typescript
// 1. Custom hook encapsula lógica
export function useCreateClass() {
  const form = useForm<CreateClassFormData>({
    resolver: zodResolver(createClassFormSchema),
    defaultValues: { ... },
  });
  
  const onSubmit = async (data) => { /* API call */ };
  
  return { form, onSubmit, loading, error };
}

// 2. Tela usa Controller do react-hook-form
<Controller
  control={form.control}
  name="fieldName"
  render={({ field: { onChange, onBlur, value } }) => (
    <Input ... />
  )}
/>
```

**Implementações:**
- ✅ `useConfigureCompany` - Configurar empresa
- ✅ `useCreateProduct` - Criar plano/preço
- ✅ `useCreateStudent` - Cadastrar aluno
- ✅ `useCreateClass` - Criar aula

**Benefícios:**
- ✅ Validação type-safe (Zod)
- ✅ Estado gerenciado automaticamente (react-hook-form)
- ✅ Lógica reutilizável (custom hooks)
- ✅ Mensagens de erro consistentes
- ✅ Código mais limpo e testável

**Data da Decisão:** Janeiro 2025

---

### 4. Estrutura de Rotas: Hierárquica por Resource

**Decisão:** Organizar rotas seguindo padrão REST-like por recurso.

**Estrutura Atual:**
```
apps/mobile/app/(admin)/
├── classes/
│   └── new.tsx          ✅ Criar aula
├── products/
│   └── new.tsx          ✅ Criar produto/plano
├── students/
│   └── new.tsx          ✅ Cadastrar aluno
├── company/
│   └── edit.tsx         ✅ Editar empresa
└── dashboard.tsx        ✅ Dashboard principal
```

**Antes (não usado):**
```
setup/
├── create-class.tsx
├── create-product.tsx
├── create-student.tsx
└── configure-company.tsx
```

**Benefícios:**
- ✅ Organização clara e intuitiva
- ✅ Facilita adicionar outras ações (edit, list, etc.)
- ✅ Padrão REST-like facilita navegação mental
- ✅ Escalável para recursos futuros

**Próximas Rotas Planejadas:**
- `classes/[id]/edit.tsx`
- `students/[id]/edit.tsx`
- `classes/index.tsx` (lista)
- `students/index.tsx` (lista)

**Data da Decisão:** Janeiro 2025

---

### 5. Onboarding Admin: Setup Guide com 5 Tarefas

**Decisão:** Sistema de onboarding com verificação de progresso e tarefas claras.

**Tarefas do Onboarding:**
1. **TASK 1:** Configurar dados da escola (nome + PIX) - 🔴 ALTA
2. **TASK 2:** Criar planos e preços - 🔴 ALTA
3. **TASK 3:** Cadastrar primeiro aluno (com assinatura) - 🔴 ALTA
4. **TASK 4:** Criar primeira aula - 🟡 MÉDIA
5. **TASK 5:** Personalizar graduações - 🟢 BAIXA (opcional, já vem pré-configurado)

**Implementação:**
- ✅ API endpoint `/setup/status` retorna progresso das 5 tarefas
- ✅ Componente `OnboardingGuide` exibe progresso visual
- ✅ Barra de progresso (0-100%)
- ✅ Tarefas marcadas como completas quando concluídas
- ✅ Links diretos para cada tarefa
- ✅ Dashboard admin mostra onboarding até estar 100% completo

**Lógica de Verificação:**
- Cada tarefa tem query específica para verificar completude
- Graduações vêm pré-configuradas (sistema IBJJF)
- Setup completo = tarefas 1-4 concluídas

**Benefícios:**
- ✅ Guia claro para novo admin
- ✅ Reduz curva de aprendizado
- ✅ Garante configuração mínima antes de usar
- ✅ Feedback visual de progresso

**Data da Decisão:** Janeiro 2025

---

### 6. Sistema de Graduações: IBJJF com Suporte Multi-Modalidade

**Decisão:** Sistema robusto de graduações seguindo padrão IBJJF, mas extensível.

**Implementação:**
- ✅ Tabela `graduation_levels` expandida com campos:
  - `sport_type` (padrão: 'bjj')
  - `age_category` ('child' ou 'adult')
  - `degree` (grau da faixa)
  - `min_age`, `max_age` (regras de idade)
  - `min_time_months` (tempo mínimo na faixa)
  - `metadata` (JSONB para regras customizadas)

**Graduações Padrão (IBJJF):**
- **Sistema Infantil:** Branca, Cinza, Amarela, Laranja, Verde (3 graus cada, até 15 anos)
- **Sistema Adulto:** Branca, Azul, Roxa, Marrom, Preta (4 graus cada, Preta até 7º grau)

**Características:**
- ✅ Criadas automaticamente ao criar nova company (trigger)
- ✅ Validação de idade e tempo mínimo na promoção
- ✅ Suporta outras modalidades no futuro (metadata)

**Data da Decisão:** Janeiro 2025

---

### 7. Email Service: Resend

**Decisão:** Usar Resend para envio de emails transacionais.

**Implementação:**
- ✅ Integração com Resend API
- ✅ Template de email inspirado em Mergent (layout limpo)
- ✅ Lazy initialization do cliente (resolve problema de env vars)
- ✅ Funções: `sendOTPEmail()`
- ✅ Suporte a HTML e texto plano

**Email Templates:**
- Template OTP com código de 6 dígitos
- Design limpo, responsivo
- Branding Gonjiu

**Data da Decisão:** Janeiro 2025

---

### 8. Design System: Baseado em Uber (Minimalista)

**Decisão:** Seguir padrões de design minimalistas inspirados na Uber.

**Características:**
- ✅ Loading bar no topo da tela (como Uber)
- ✅ Inputs com foco claro (border preto quando focado)
- ✅ Feedback visual imediato
- ✅ Tipografia clara e hierárquica
- ✅ Cores neutras (preto, cinza, branco)
- ✅ Espaçamento generoso

**Componentes Base:**
- `Screen` - Container principal
- `Stack` - Layout vertical com gap
- `Text` - Tipografia com variantes
- `Button` - Botões com variantes (primary, secondary)
- `Input` - Inputs com estados (focus, error)
- `LoadingBar` - Barra de loading no topo
- `InputOtpCode` - Input especializado para OTP

**Data da Decisão:** Janeiro 2025

---

## ✅ Progresso Detalhado

### Backend API (100% Completo)

#### Autenticação
- ✅ `POST /auth/send-otp` - Envia código OTP
- ✅ `POST /auth/verify-otp` - Verifica código e retorna tokens
- ✅ `GET /auth/me` - Obtém perfil do usuário
- ✅ `POST /auth/logout` - Encerra sessão (invalida no Supabase)
- ✅ `POST /auth/check-email` - Verifica se email existe

#### Companies
- ✅ `GET /companies` - Obtém dados da company
- ✅ `PATCH /companies` - Atualiza company (admin)

#### Profiles
- ✅ `GET /profiles` - Lista perfis (com filtros)
- ✅ `GET /profiles/:id` - Detalhes de perfil
- ✅ `POST /profiles` - Cria perfil (admin) + usuário no Auth
- ✅ `PATCH /profiles/:id` - Atualiza perfil (admin)
- ✅ `DELETE /profiles/:id` - Deleta perfil (admin) + usuário no Auth

#### Profile Guardians
- ✅ `GET /profile-guardians` - Lista relações guardian-student
- ✅ `GET /profile-guardians/:id` - Detalhes de relação
- ✅ `POST /profile-guardians` - Cria relação (admin)
- ✅ `DELETE /profile-guardians/:id` - Deleta relação (admin)

#### Products
- ✅ `GET /products` - Lista produtos
- ✅ `GET /products/:id` - Detalhes de produto
- ✅ `POST /products` - Cria produto (admin)
- ✅ `PATCH /products/:id` - Atualiza produto (admin)
- ✅ `DELETE /products/:id` - Deleta produto (admin, com validações)

#### Prices
- ✅ `GET /prices/product/:productId` - Lista preços de um produto
- ✅ `GET /prices/:id` - Detalhes de preço
- ✅ `POST /prices` - Cria preço (admin)
- ✅ `PATCH /prices/:id` - Atualiza preço (admin)
- ✅ `DELETE /prices/:id` - Deleta preço (admin, com validações)

#### Subscriptions
- ✅ `GET /subscriptions` - Lista assinaturas (com filtros)
- ✅ `GET /subscriptions/:id` - Detalhes de assinatura
- ✅ `POST /subscriptions` - Cria assinatura (admin)
- ✅ `PATCH /subscriptions/:id` - Atualiza assinatura (admin)

#### Classes
- ✅ `GET /classes` - Lista aulas
- ✅ `GET /classes/:id` - Detalhes de aula
- ✅ `GET /classes/:id/occurrences` - Lista ocorrências de uma aula
- ✅ `POST /classes` - Cria aula (admin)
- ✅ `PATCH /classes/:id` - Atualiza aula (admin)
- ✅ `DELETE /classes/:id` - Deleta aula (admin, com validações)

#### Class Occurrences
- ✅ `GET /class-occurrences` - Lista ocorrências (com filtros)
- ✅ `GET /class-occurrences/:id` - Detalhes de ocorrência
- ✅ `POST /class-occurrences` - Cria ocorrência (admin)
- ✅ `DELETE /class-occurrences/:id` - Deleta ocorrência (admin)

#### Graduations
- ✅ `GET /graduations` - Lista níveis de graduação
- ✅ `GET /graduations/history/:profileId` - Histórico de graduações
- ✅ `POST /graduations/promote` - Promove aluno (admin)

#### Setup
- ✅ `GET /setup/status` - Status do onboarding (5 tarefas)

#### Outros (Já implementados anteriormente)
- ✅ Check-ins (criar, listar, validar)
- ✅ Invoices (listar, obter, atualizar)

---

### Mobile Frontend - Admin (60% Completo)

#### Autenticação
- ✅ Tela de login com email
- ✅ Tela de OTP (6 dígitos)
- ✅ Tela de usuário não encontrado
- ✅ Hook `useAuth` com persistência de sessão
- ✅ Proteção de rotas
- ✅ Logout funcional

#### Onboarding
- ✅ Componente `OnboardingGuide` com progresso visual
- ✅ Hook `useSetupStatus` para buscar status
- ✅ Integração no dashboard admin
- ✅ Navegação para tarefas

#### Telas de Criação/Configuração
- ✅ `classes/new.tsx` - Criar aula (com react-hook-form + zod)
- ✅ `products/new.tsx` - Criar plano/preço (com react-hook-form + zod)
- ✅ `students/new.tsx` - Cadastrar aluno + assinatura (com react-hook-form + zod)
- ✅ `company/edit.tsx` - Configurar empresa (com react-hook-form + zod)

#### Custom Hooks (Padrão Estabelecido)
- ✅ `useConfigureCompany` - Configurar empresa
- ✅ `useCreateProduct` - Criar produto/preço
- ✅ `useCreateStudent` - Cadastrar aluno
- ✅ `useCreateClass` - Criar aula

#### Dashboard
- ✅ Estrutura básica
- ✅ Integração com onboarding
- ✅ Botão de logout
- ❌ Dashboard completo (quando onboarding está 100%)

**Pendências:**
- [ ] Dashboard completo com métricas
- [ ] Lista de alunos
- [ ] Lista de aulas
- [ ] Lista de produtos
- [ ] Visão geral da escola

---

### Mobile Frontend - Student (5% Completo)

#### Telas Existentes
- ✅ Estrutura básica (`home.tsx` placeholder)
- ✅ Layout e rotas configurados

**Pendências (PRÓXIMA PRIORIDADE):**
- [ ] Home do aluno funcional
  - [ ] Listar aulas da semana
  - [ ] Próximas aulas
  - [ ] Botão de check-in
  - [ ] Status da assinatura
  - [ ] Cards informativos
- [ ] Tela de check-in
- [ ] Tela de faturas
- [ ] Tela de progresso

---

### Mobile Frontend - Guardian (0% Completo)

**Pendências:**
- [ ] Tela de seleção de aluno
- [ ] Context para aluno selecionado
- [ ] Adaptar telas do aluno para modo guardian (read-only)
- [ ] Confirmação de pagamento

---

### Worker/Jobs (50% Completo)

#### Jobs Implementados
- ✅ `generate-invoices` - Gera faturas automaticamente
- ✅ `mark-overdue-invoices` - Marca faturas vencidas
- ✅ `ping` - Job de exemplo

**Pendências:**
- [ ] `generate-class-occurrences` - Criar ocorrências semanais das aulas
- [ ] Limpeza de dados antigos (opcional)

---

### Banco de Dados (100% Completo)

#### Tabelas Principais
- ✅ `companies` - Escolas
- ✅ `profiles` - Usuários (students, guardians, admins)
- ✅ `profile_guardians` - Relações guardian-student
- ✅ `graduation_levels` - Níveis de graduação (IBJJF)
- ✅ `profile_graduation_history` - Histórico de graduações
- ✅ `products` - Produtos/Planos
- ✅ `prices` - Preços
- ✅ `subscriptions` - Assinaturas
- ✅ `classes` - Aulas recorrentes
- ✅ `class_occurrences` - Ocorrências específicas de aulas
- ✅ `check_ins` - Presenças
- ✅ `invoices` - Faturas
- ✅ `otp_codes` - Códigos OTP temporários

#### Segurança
- ✅ Row Level Security (RLS) em todas as tabelas
- ✅ Políticas por role (student, guardian, admin)
- ✅ Isolamento por `company_id`
- ✅ Funções helper (get_user_company_id, is_guardian_of)

#### Funcionalidades
- ✅ Triggers para `updated_at`
- ✅ Trigger para criar graduações padrão ao criar company
- ✅ Constraints e validações no banco

---

## ✅ Home do Aluno - IMPLEMENTADO

**Data de Conclusão:** Janeiro 2025  
**Status:** 🟢 Completo

### Funcionalidades Implementadas

#### 1. Header/Status Card ✅
- ✅ Saudação personalizada (nome do aluno)
- ✅ Status da assinatura (ativo/inadimplente/inativo)
- ✅ Indicador visual de status (badge colorido)

#### 2. Próxima Aula ✅
- ✅ Card destacado com próxima aula (fundo preto)
- ✅ Data formatada (hoje/amanhã/dia da semana + data completa)
- ✅ Horário (início e fim)
- ✅ Nome da aula
- ✅ Botão "Fazer Check-in" (quando aplicável)
- ✅ Badge "Check-in realizado" quando já feito

#### 3. Aulas da Semana ✅
- ✅ Lista de aulas dos próximos 7 dias (domingo a sábado)
- ✅ Organizada por data/horário
- ✅ Status visual:
  - Pode fazer check-in (botão habilitado)
  - Já fez check-in (ícone de check verde)
  - Aula já realizada (texto cinza)
  - Não pode (inadimplente/inativo)

#### 4. Ações Rápidas ✅
- ✅ Cards clicáveis para Faturas e Progresso
- ⚠️ Navegação ainda não implementada (rotas futuras)

#### 5. Integração com API ✅
- ✅ Hook customizado `useStudentHome`
- ✅ Fetch em paralelo de:
  - Assinatura do aluno (`/subscriptions`)
  - `class_occurrences` da semana (`/class-occurrences`)
  - Check-ins recentes (`/check-ins`)
- ✅ Validação de check-in disponível (no frontend + backend)

#### 6. Check-in Funcional ✅
- ✅ Botão de check-in integrado com API
- ✅ Validação no frontend (UX) + backend (segurança)
- ✅ Loading state durante check-in
- ✅ Refresh automático após check-in bem-sucedido

### Arquivos Criados/Modificados

#### Hooks ✅
- ✅ `apps/mobile/hooks/useStudentHome.tsx` - Hook completo para buscar dados da home

#### Telas ✅
- ✅ `apps/mobile/app/(student)/home.tsx` - Refatorado completamente

### Funcionalidades Técnicas

- ✅ Formatação de datas (hoje/amanhã/dia da semana)
- ✅ Formatação de horários
- ✅ Cálculo de próxima aula (primeira aula futura)
- ✅ Verificação de check-in realizado
- ✅ Validação de check-in disponível (assina + não fez + antes do horário)
- ✅ Loading states e error handling
- ✅ Refresh manual dos dados

### Dependências de API Utilizadas

Todas as rotas necessárias já estavam implementadas:
- ✅ `GET /subscriptions?profileId=xxx` - Assinatura do aluno
- ✅ `GET /class-occurrences?startDate=xxx&endDate=xxx` - Aulas da semana
- ✅ `GET /check-ins?profileId=xxx` - Check-ins do aluno
- ✅ `POST /check-ins` - Fazer check-in

### Design Implementado

Seguindo padrões estabelecidos:
- ✅ Loading bar no topo durante carregamento
- ✅ Cards com espaçamento adequado e bordas suaves
- ✅ Botões com estados disabled quando necessário
- ✅ Feedback visual claro (cores, ícones)
- ✅ Empty states quando não há dados
- ✅ Design minimalista inspirado em Uber

### Próximas Melhorias (Futuras)

- [ ] Navegação para telas de Faturas e Progresso
- [ ] Toast/Alert para feedback de check-in (sucesso/erro)
- [ ] Pull-to-refresh na lista
- [ ] Otimização de performance (memo, useMemo)
- [ ] Testes unitários do hook

---

## 📊 Métricas de Progresso

### Por Categoria

**Backend:**
- Rotas API: 95% (quase tudo implementado)
- Validações: 100%
- Segurança: 100% (RLS + autenticação)

**Frontend Admin:**
- Autenticação: 100%
- Onboarding: 100%
- Criação de recursos: 100%
- Visualização/Listagem: 0%
- Edição: 0%

**Frontend Student:**
- Autenticação: 100%
- Home: 95% ✅ (completo com check-in integrado)
- Check-in: 80% ✅ (funcional na home, falta tela dedicada)
- Faturas: 0%
- Progresso: 0%

**Frontend Guardian:**
- 0% (não iniciado)

### Por Feature (MVP Core)

| Feature | Backend | Frontend | Status Geral |
|---------|---------|----------|--------------|
| Autenticação (OTP) | ✅ 100% | ✅ 95% | 🟢 98% |
| Onboarding Admin | ✅ 100% | ✅ 100% | 🟢 100% |
| CRUD Alunos | ✅ 100% | 🟡 50% | 🟡 75% |
| CRUD Aulas | ✅ 100% | 🟡 50% | 🟡 75% |
| CRUD Planos | ✅ 100% | 🟡 50% | 🟡 75% |
| Check-in | ✅ 100% | 🟡 80% | 🟢 90% |
| Faturas | ✅ 100% | ❌ 0% | 🟡 50% |
| Progresso | ✅ 80% | ❌ 0% | 🔴 40% |

---

## 🔄 Histórico de Decisões

### Janeiro 2025

1. **OTP-Only Authentication** - Simplificação do fluxo de auth
2. **Long-term Sessions (1 ano)** - Melhor UX móvel
3. **react-hook-form + Zod Pattern** - Padrão obrigatório para forms
4. **Hierarchical Routes** - Estrutura REST-like
5. **Onboarding System** - 5 tarefas com verificação
6. **IBJJF Graduation System** - Padrão com extensibilidade
7. **Resend Email Service** - Emails transacionais
8. **Uber-inspired Design** - Minimalismo e clareza

---

## 📝 Notas Importantes

### Padrões Estabelecidos

1. **Todos os formulários** devem usar:
   - Custom hook encapsulando lógica
   - react-hook-form para gerenciamento de estado
   - Zod para validação
   - Controller para integrar Input com react-hook-form

2. **Todas as telas** devem ter:
   - LoadingBar no topo durante carregamento
   - Tratamento de erros consistente
   - Navegação clara

3. **Todas as rotas API** devem:
   - Validar entrada com Zod
   - Retornar erros consistentes
   - Respeitar RLS e company_id
   - Ter tratamento de erros adequado

### Boas Práticas Aprendidas

1. **Lazy initialization** para serviços externos (Resend)
2. **Type assertions temporárias** quando tipos do Supabase estão desatualizados
3. **Validação dupla** (client + server) para segurança
4. **Progresso visual** melhora UX significativamente
5. **Estrutura hierárquica** facilita manutenção e escalabilidade

---

## 🎯 Próximos Passos Definidos

### Fase Atual: Home do Aluno (Opção 1 Escolhida)

**Objetivo:** Implementar a experiência principal do aluno.

**Tarefas:**
1. Criar hook `useStudentHome`
2. Refatorar `apps/mobile/app/(student)/home.tsx`
3. Implementar cards de informação
4. Integrar check-in
5. Adicionar links para outras telas

**Estimativa:** 4-6 horas

**Após conclusão:**
- Tela de check-in dedicada
- Tela de faturas
- Tela de progresso
- Dashboard admin completo

---

**Documento mantido atualizado conforme progresso do projeto.**

