# Prompt: Revisar e Corrigir Navegação - Outros Perfis (Student, Guardian, Professor)

## Instruções
Revisar sistematicamente todas as telas dos perfis Student, Guardian e Professor e garantir que todos os links de navegação necessários estejam implementados, seguindo o mesmo padrão da revisão do Admin.

---

## PERFIL: STUDENT (Aluno)

### Telas Existentes:
- `home.tsx` - Tela inicial do aluno
- `progress.tsx` - Progresso do aluno
- `invoices.tsx` - Faturas do aluno
- `invoices/[id].tsx` - Detalhes da fatura
- `classes/index.tsx` - Agenda de aulas
- `classes/[id].tsx` - Detalhes da aula
- `check-ins.tsx` - Histórico de presenças
- `profile.tsx` - Perfil do aluno
- `profile/edit.tsx` - Editar perfil
- `support.tsx` - Suporte

### Tarefas por Tela:

#### 1. Student Home (`apps/mobile/app/(student)/home.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link para progresso → `/(student)/progress`
- [ ] Link para faturas → `/(student)/invoices`
- [ ] Link para agenda de aulas → `/(student)/classes`
- [ ] Link para perfil → `/(student)/profile`
- [ ] Card "Próxima Aula" deve ser clicável → `/(student)/classes/[id]`
- [ ] Cards de "Histórico Recente" devem ser clicáveis → `/(student)/classes/[id]`
- [ ] Link para suporte → `/(student)/support`

#### 2. Student Progress (`apps/mobile/app/(student)/progress.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Itens da timeline (check-ins) devem ser clicáveis → `/(student)/classes/[id]`
- [ ] Link de volta para home
- [ ] Link para ver histórico completo → `/(student)/check-ins`

#### 3. Student Invoices (`apps/mobile/app/(student)/invoices.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Cards de faturas devem ser clicáveis → `/(student)/invoices/[id]`
- [ ] Link de volta para home
- [ ] Link para suporte → `/(student)/support`

#### 4. Student Invoice Details (`apps/mobile/app/(student)/invoices/[id].tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link de volta para lista de faturas
- [ ] Link para suporte → `/(student)/support`

#### 5. Student Classes (`apps/mobile/app/(student)/classes/index.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Cards de aulas devem ser clicáveis → `/(student)/classes/[id]`
- [ ] Link de volta para home
- [ ] Empty state deve ter link para home ou dashboard

#### 6. Student Class Details (`apps/mobile/app/(student)/classes/[id].tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link de volta para agenda
- [ ] Link para suporte (se houver restrição) → `/(student)/support`

#### 7. Student Check-ins (`apps/mobile/app/(student)/check-ins.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Cards de check-ins devem ser clicáveis → `/(student)/classes/[id]`
- [ ] Link de volta para home
- [ ] Link para progresso → `/(student)/progress`

#### 8. Student Profile (`apps/mobile/app/(student)/profile.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link "Editar informações" → `/(student)/profile/edit`
- [ ] Link para faturas → `/(student)/invoices`
- [ ] Link para progresso → `/(student)/progress`
- [ ] Link para suporte → `/(student)/support`
- [ ] Link de volta para home

#### 9. Student Profile Edit (`apps/mobile/app/(student)/profile/edit.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link de volta para perfil (após salvar ou cancelar)

#### 10. Student Support (`apps/mobile/app/(student)/support.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link de volta para home
- [ ] Links secundários (faturas, editar informações) devem funcionar

---

## PERFIL: GUARDIAN (Responsável)

### Telas Existentes:
- `home.tsx` - Tela inicial do responsável
- `progress.tsx` - Progresso do aluno
- `check-ins.tsx` - Presenças do aluno
- `invoices.tsx` - Faturas do aluno
- `invoices/[id].tsx` - Detalhes da fatura
- `profile.tsx` - Resumo do aluno
- `support.tsx` - Suporte
- `select-student.tsx` - Selecionar aluno
- `classes.tsx` - Aulas (se existir)

### Tarefas por Tela:

#### 1. Guardian Home (`apps/mobile/app/(guardian)/home.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link para progresso → `/(guardian)/progress`
- [ ] Link para presenças → `/(guardian)/check-ins`
- [ ] Link para faturas → `/(guardian)/invoices`
- [ ] Link para resumo do aluno → `/(guardian)/profile`
- [ ] Link "Trocar aluno" → `/(guardian)/select-student`
- [ ] Link para suporte → `/(guardian)/support`

#### 2. Guardian Progress (`apps/mobile/app/(guardian)/progress.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link de volta para home
- [ ] Link para presenças → `/(guardian)/check-ins`

#### 3. Guardian Check-ins (`apps/mobile/app/(guardian)/check-ins.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Cards de check-ins devem ser clicáveis → `/(guardian)/classes/[id]` (se existir)
- [ ] Link de volta para home
- [ ] Link para progresso → `/(guardian)/progress`

#### 4. Guardian Invoices (`apps/mobile/app/(guardian)/invoices.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Cards de faturas devem ser clicáveis → `/(guardian)/invoices/[id]`
- [ ] Link de volta para home
- [ ] Link para suporte → `/(guardian)/support`

#### 5. Guardian Invoice Details (`apps/mobile/app/(guardian)/invoices/[id].tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link de volta para lista de faturas
- [ ] Link para suporte → `/(guardian)/support`

#### 6. Guardian Profile (`apps/mobile/app/(guardian)/profile.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link para progresso → `/(guardian)/progress`
- [ ] Link para presenças → `/(guardian)/check-ins`
- [ ] Link de volta para home
- [ ] Link "Trocar aluno" → `/(guardian)/select-student`

#### 7. Guardian Support (`apps/mobile/app/(guardian)/support.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link de volta para home

#### 8. Guardian Select Student (`apps/mobile/app/(guardian)/select-student.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Cards de alunos devem navegar para home após seleção
- [ ] Link de volta (se necessário)

---

## PERFIL: PROFESSOR (Instrutor)

### Telas Existentes:
- `dashboard.tsx` - Dashboard do instrutor
- `classes/index.tsx` - Lista de aulas
- `classes/today.tsx` - Aulas de hoje
- `classes/[id].tsx` - Detalhes da aula
- `classes/[id]/students.tsx` - Alunos da aula
- `classes/[id]/students/[studentId]/validate.tsx` - Validar presença
- `students/index.tsx` - Lista de alunos
- `students/[id].tsx` - Detalhes do aluno
- `students/[id]/progress.tsx` - Progresso do aluno
- `students/[id]/history.tsx` - Histórico do aluno
- `students/new.tsx` - Criar aluno (se permitido)
- `check-ins.tsx` - Check-ins (se existir)
- `profile/edit.tsx` - Editar perfil
- `support.tsx` - Suporte
- `reports.tsx` - Relatórios (se existir)

### Tarefas por Tela:

#### 1. Professor Dashboard (`apps/mobile/app/(professor)/dashboard.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Cards de aulas de hoje devem ser clicáveis → `/(professor)/classes/[id]`
- [ ] Link "Ver todas as aulas de hoje" → `/(professor)/classes/today`
- [ ] Link para lista de aulas → `/(professor)/classes`
- [ ] Link para lista de alunos → `/(professor)/students`
- [ ] Link para suporte → `/(professor)/support`

#### 2. Professor Classes List (`apps/mobile/app/(professor)/classes/index.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Cards de aulas devem ser clicáveis → `/(professor)/classes/[id]`
- [ ] Link "Aulas de hoje" → `/(professor)/classes/today`
- [ ] Link de volta para dashboard

#### 3. Professor Classes Today (`apps/mobile/app/(professor)/classes/today.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Cards de aulas devem ser clicáveis → `/(professor)/classes/[id]`
- [ ] Link de volta para dashboard
- [ ] Link para lista completa → `/(professor)/classes`

#### 4. Professor Class Details (`apps/mobile/app/(professor)/classes/[id].tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link "Ver lista de alunos" → `/(professor)/classes/[id]/students`
- [ ] Link de volta para dashboard ou lista de aulas
- [ ] Link para validar presença (se aplicável)

#### 5. Professor Class Students (`apps/mobile/app/(professor)/classes/[id]/students.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Cards de alunos devem ser clicáveis → `/(professor)/students/[id]`
- [ ] Indicadores de presença devem navegar para validação → `/(professor)/classes/[id]/students/[studentId]/validate`
- [ ] Link de volta para detalhes da aula

#### 6. Professor Validate Attendance (`apps/mobile/app/(professor)/classes/[id]/students/[studentId]/validate.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link de volta para lista de alunos da aula
- [ ] Após confirmar/reverter, voltar para lista de alunos

#### 7. Professor Students List (`apps/mobile/app/(professor)/students/index.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Cards de alunos devem ser clicáveis → `/(professor)/students/[id]`
- [ ] Link de volta para dashboard
- [ ] Link para criar aluno (se permitido) → `/(professor)/students/new`

#### 8. Professor Student Details (`apps/mobile/app/(professor)/students/[id].tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link "Ver Progresso" → `/(professor)/students/[id]/progress`
- [ ] Link "Ver Histórico" → `/(professor)/students/[id]/history`
- [ ] Link de volta para lista de alunos

#### 9. Professor Student Progress (`apps/mobile/app/(professor)/students/[id]/progress.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link "Ver Histórico" → `/(professor)/students/[id]/history`
- [ ] Link de volta para detalhes do aluno
- [ ] Itens da timeline devem ser clicáveis (se aplicável)

#### 10. Professor Student History (`apps/mobile/app/(professor)/students/[id]/history.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link de volta para detalhes do aluno
- [ ] Link para progresso → `/(professor)/students/[id]/progress`

#### 11. Professor Support (`apps/mobile/app/(professor)/support.tsx`)
**Verificar e adicionar se faltar:**

- [ ] Link de volta para dashboard

---

## Padrões de Navegação (Aplicar em Todos os Perfis)

### 1. Header com Botão de Voltar
```tsx
<Header
  title="Título"
  showBackButton
  onBackPress={() => router.back()}
/>
```

### 2. Cards Clicáveis
```tsx
<TouchableOpacity
  onPress={() => router.push('/route' as any)}
  activeOpacity={0.7}
>
  {/* conteúdo do card */}
</TouchableOpacity>
```

### 3. Links em Botões
```tsx
<Button
  title="Ver detalhes"
  onPress={() => router.push('/route' as any)}
  variant="secondary"
/>
```

### 4. Navegação Após Ações
- Após salvar: `router.back()` ou atualizar lista
- Após criar: navegar para detalhes ou voltar para lista
- Após confirmar: voltar para tela anterior

---

## Checklist Global de Validação

### Para cada perfil, verificar:

1. [ ] **Home/Dashboard como Hub:**
   - Todos os links principais estão presentes
   - Cards clicáveis navegam corretamente
   - Não há telas órfãs

2. [ ] **Fluxos Principais Completos:**
   - Home → Detalhes → Voltar
   - Home → Lista → Detalhes → Voltar
   - Home → Ação → Confirmação → Voltar

3. [ ] **Links Contextuais:**
   - Fatura → Aluno (quando aplicável)
   - Aula → Aluno (quando aplicável)
   - Check-in → Aula

4. [ ] **Navegação Consistente:**
   - Todos os headers têm botão de voltar quando necessário
   - Padrão visual consistente
   - Feedback visual em elementos clicáveis

---

## Prioridades de Implementação

### Alta Prioridade:
1. Adicionar links principais no Home/Dashboard de cada perfil
2. Tornar cards clicáveis em todas as listas
3. Adicionar botões de voltar onde faltam

### Média Prioridade:
4. Adicionar links contextuais (ex: fatura → aluno)
5. Melhorar navegação entre telas relacionadas
6. Adicionar links em empty states

### Baixa Prioridade:
7. Melhorar breadcrumbs (se necessário)
8. Adicionar navegação com histórico
9. Otimizar fluxos complexos

---

## Como Executar

1. **Para cada perfil (Student, Guardian, Professor):**
   - Abrir cada tela listada
   - Verificar se os links marcados estão implementados
   - Implementar os que faltam seguindo os padrões

2. **Testar fluxos:**
   - Navegar do home/dashboard para cada seção
   - Verificar se é possível voltar
   - Verificar se links contextuais funcionam

3. **Validar experiência:**
   - Garantir que não há telas órfãs
   - Garantir que todos os fluxos principais estão completos
   - Verificar se a navegação é intuitiva

---

## Notas Importantes

- Manter consistência com o design system existente
- Usar componentes de navegação do `@gonjiu/ui` quando disponíveis
- Seguir os padrões de navegação do Expo Router
- Algumas navegações podem depender de funcionalidades ainda não implementadas
- Manter o tom e estilo conforme o "Gonjiu Fixed Design Prompt"

