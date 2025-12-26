# Prompt de Revisão de Navegação e Integração de Telas

## Contexto
Durante a implementação das telas do admin conforme o "Gonjiu Fixed Design Prompt", as telas foram criadas de forma isolada. Agora precisamos garantir que todas as navegações necessárias estejam implementadas e que a experiência do usuário seja fluida entre as diferentes seções.

## Objetivo
Revisar sistematicamente todas as telas implementadas e garantir que:
1. Todos os links de navegação necessários estejam presentes
2. A navegação seja consistente em todas as telas
3. Não haja telas órfãs (sem acesso)
4. Os fluxos principais estejam completos

## Telas Implementadas

### Admin Dashboard (`apps/mobile/app/(admin)/dashboard.tsx`)
**Conteúdo atual:**
- Total de alunos ativos
- Aulas de hoje (até 3)
- Resumo financeiro (pago/pendente/vencido)
- Alertas (alunos inadimplentes e ausentes)

**Navegações necessárias:**
- [ ] Link para lista de alunos (`/(admin)/students`)
- [ ] Link para lista de aulas (`/(admin)/classes`)
- [ ] Link para visão financeira (`/(admin)/finance`)
- [ ] Link para lista de faturas (`/(admin)/invoices`)
- [ ] Link para detalhes de aluno inadimplente (ao clicar no card)
- [ ] Link para detalhes de aluno ausente (ao clicar no card)
- [ ] Link para detalhes de aula (ao clicar nas aulas de hoje)

### Admin – Students List (`apps/mobile/app/(admin)/students/index.tsx`)
**Conteúdo atual:**
- Lista de alunos com status

**Navegações necessárias:**
- [x] Link para detalhes do aluno (ao clicar no card)
- [ ] Link para adicionar novo aluno (`/(admin)/students/new`)
- [ ] Link de volta para dashboard

### Admin – Student Details (`apps/mobile/app/(admin)/students/[id].tsx`)
**Conteúdo atual:**
- Informações básicas do aluno
- Status de matrícula
- Resumo de presença
- Resumo de progresso
- Status financeiro

**Navegações necessárias:**
- [x] Link para editar informações (`/(admin)/students/[id]/edit`)
- [ ] Link para ver faturas do aluno (filtrar por aluno)
- [ ] Link para ver progresso completo do aluno
- [ ] Link para ver histórico de presença do aluno
- [ ] Link de volta para lista de alunos

### Admin – Student Edit (`apps/mobile/app/(admin)/students/[id]/edit.tsx`)
**Navegações necessárias:**
- [x] Link de volta (após salvar ou cancelar)

### Admin – Classes List (`apps/mobile/app/(admin)/classes/index.tsx`)
**Conteúdo atual:**
- Lista de aulas com horário e instrutor

**Navegações necessárias:**
- [x] Link para detalhes da aula (ao clicar no card)
- [x] Link para criar nova aula (`/(admin)/classes/new`)
- [ ] Link de volta para dashboard

### Admin – Class Details (`apps/mobile/app/(admin)/classes/[id].tsx`)
**Conteúdo atual:**
- Detalhes da aula
- Formulário de edição

**Navegações necessárias:**
- [x] Link de volta (após salvar ou cancelar)
- [ ] Link para atribuir instrutor (quando implementado)
- [ ] Link para ver ocorrências da aula

### Admin – Finance Overview (`apps/mobile/app/(admin)/finance.tsx`)
**Conteúdo atual:**
- Receita mensal total
- Contagem de faturas pendentes
- Contagem de faturas vencidas

**Navegações necessárias:**
- [x] Link para lista de faturas (`/(admin)/invoices`)
- [ ] Link de volta para dashboard

### Admin – Invoices List (`apps/mobile/app/(admin)/invoices/index.tsx`)
**Conteúdo atual:**
- Lista de faturas com status

**Navegações necessárias:**
- [x] Link para detalhes da fatura (ao clicar no card)
- [ ] Link de volta para dashboard ou finance
- [ ] Link para filtrar por aluno (quando necessário)

### Admin – Invoice Details (`apps/mobile/app/(admin)/invoices/[id].tsx`)
**Conteúdo atual:**
- Detalhes da fatura
- Ações de marcar como paga

**Navegações necessárias:**
- [x] Link de volta para lista de faturas
- [ ] Link para detalhes do aluno (quando aplicável)

### Admin – Instructors List (`apps/mobile/app/(admin)/instructors/index.tsx`)
**Conteúdo atual:**
- Lista de instrutores com aulas atribuídas

**Navegações necessárias:**
- [x] Link para criar novo instrutor (`/(admin)/instructors/new`)
- [ ] Link para detalhes do instrutor (ao clicar no card)
- [ ] Link de volta para dashboard
- [ ] Link para atribuir aulas (na tela de detalhes)

### Admin – Settings (`apps/mobile/app/(admin)/settings.tsx`)
**Conteúdo atual:**
- Informações básicas da academia
- Configuração de pagamento
- Preferências de notificação

**Navegações necessárias:**
- [x] Link de volta
- [ ] Link para editar perfil do admin (`/(admin)/profile/edit`)

## Checklist de Navegação Global

### Header/Navigation Bar
- [ ] Verificar se todas as telas têm botão de voltar quando necessário
- [ ] Verificar se o header está consistente em todas as telas
- [ ] Verificar se há navegação por tabs ou menu lateral (se aplicável)

### Dashboard como Hub Central
- [ ] Dashboard deve ter links para todas as seções principais:
  - [ ] Alunos
  - [ ] Aulas
  - [ ] Financeiro
  - [ ] Instrutores
  - [ ] Configurações
- [ ] Cards clicáveis no dashboard devem navegar para telas relevantes

### Fluxos Principais

#### Fluxo de Gestão de Alunos
1. Dashboard → Lista de Alunos
2. Lista de Alunos → Detalhes do Aluno
3. Detalhes do Aluno → Editar Aluno
4. Detalhes do Aluno → Faturas do Aluno
5. Detalhes do Aluno → Progresso do Aluno
6. Lista de Alunos → Adicionar Aluno

#### Fluxo de Gestão de Aulas
1. Dashboard → Lista de Aulas
2. Lista de Aulas → Detalhes da Aula
3. Lista de Aulas → Criar Aula
4. Detalhes da Aula → Atribuir Instrutor (quando implementado)

#### Fluxo Financeiro
1. Dashboard → Visão Financeira
2. Visão Financeira → Lista de Faturas
3. Lista de Faturas → Detalhes da Fatura
4. Detalhes da Fatura → Detalhes do Aluno (quando aplicável)

#### Fluxo de Instrutores
1. Dashboard → Lista de Instrutores
2. Lista de Instrutores → Criar Instrutor
3. Lista de Instrutores → Detalhes do Instrutor
4. Detalhes do Instrutor → Atribuir Aulas

## Tarefas de Implementação

### Prioridade Alta
1. **Adicionar links no Dashboard:**
   - Card de alunos → `/(admin)/students`
   - Card de aulas → `/(admin)/classes`
   - Card financeiro → `/(admin)/finance`
   - Cards de alertas → detalhes relevantes

2. **Adicionar botão "Adicionar aluno" na lista de alunos:**
   - Verificar se já existe no header
   - Se não, adicionar

3. **Adicionar navegação de volta consistente:**
   - Todas as telas devem ter botão de voltar quando necessário
   - Usar `router.back()` ou navegação explícita

### Prioridade Média
4. **Adicionar links contextuais:**
   - Na lista de faturas, link para filtrar por aluno
   - Nos detalhes da fatura, link para o aluno
   - Nos detalhes do aluno, links para faturas, progresso e presença

5. **Adicionar navegação entre telas relacionadas:**
   - Aluno ↔ Faturas
   - Aula ↔ Instrutor
   - Fatura ↔ Aluno

### Prioridade Baixa
6. **Melhorar navegação com breadcrumbs ou histórico:**
   - Considerar adicionar breadcrumbs em telas profundas
   - Melhorar navegação com histórico

## Padrões de Navegação a Seguir

1. **Botão de voltar:**
   - Sempre usar `Header` com `showBackButton` e `onBackPress={() => router.back()}`
   - Ou usar `router.push()` com caminho explícito quando necessário

2. **Links em cards:**
   - Cards clicáveis devem usar `TouchableOpacity` com `onPress` navegando para a tela relevante
   - Adicionar `activeOpacity={0.7}` para feedback visual

3. **Botões de ação:**
   - Botões primários para ações principais
   - Botões secundários para ações secundárias
   - Sempre usar `router.push()` com caminho completo

4. **Navegação após ações:**
   - Após salvar, voltar para a tela anterior ou atualizar a lista
   - Após criar, navegar para a tela de detalhes ou voltar para a lista

## Como Usar Este Prompt

1. **Revisar cada tela listada:**
   - Abrir o arquivo
   - Verificar se os links de navegação estão implementados
   - Marcar como concluído quando implementado

2. **Testar fluxos principais:**
   - Navegar do dashboard para cada seção
   - Verificar se é possível voltar
   - Verificar se os links contextuais funcionam

3. **Implementar navegações faltantes:**
   - Adicionar links conforme checklist
   - Garantir consistência visual
   - Testar navegação

4. **Validar experiência:**
   - Garantir que não há telas órfãs
   - Garantir que todos os fluxos principais estão completos
   - Verificar se a navegação é intuitiva

## Notas Importantes

- Algumas navegações podem depender de funcionalidades ainda não implementadas (ex: atribuir instrutor)
- Manter consistência com o design system existente
- Usar os componentes de navegação do `@gonjiu/ui` quando disponíveis
- Seguir os padrões de navegação do Expo Router

