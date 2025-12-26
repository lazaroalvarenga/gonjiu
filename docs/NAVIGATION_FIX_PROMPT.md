# Prompt: Revisar e Corrigir Navegação entre Telas do Admin

## Instruções
Revisar sistematicamente todas as telas do admin e garantir que todos os links de navegação necessários estejam implementados. As telas foram criadas de forma isolada e precisam ser conectadas adequadamente.

## Tarefas por Tela

### 1. Dashboard (`apps/mobile/app/(admin)/dashboard.tsx`)
**Verificar e adicionar se faltar:**

- [x] Link "Ver alunos" no card de alunos → `/(admin)/students` (JÁ EXISTE)
- [x] Link "Ver aulas" no card de aulas → `/(admin)/classes` (JÁ EXISTE)
- [ ] **ADICIONAR:** Link no card financeiro para `/(admin)/finance` (atualmente só tem link para invoices)
- [ ] **ADICIONAR:** Cards de "Alunos Inadimplentes" e "Alunos Ausentes" devem ser clicáveis e navegar para:
  - Inadimplentes → `/(admin)/students` (com filtro ou destaque)
  - Ausentes → `/(admin)/students` (com filtro ou destaque)
- [ ] **ADICIONAR:** Aulas de hoje devem ser clicáveis e navegar para `/(admin)/classes/[id]`
- [ ] **ADICIONAR:** Link "Ver todas" nas aulas de hoje → `/(admin)/classes` (verificar se já existe)

### 2. Students List (`apps/mobile/app/(admin)/students/index.tsx`)
**Verificar e adicionar se faltar:**

- [x] Link para detalhes do aluno ao clicar no card (JÁ EXISTE)
- [ ] **VERIFICAR:** Botão "Adicionar aluno" no header → `/(admin)/students/new`
- [ ] **ADICIONAR:** Link de volta para dashboard (se não houver)

### 3. Student Details (`apps/mobile/app/(admin)/students/[id].tsx`)
**Verificar e adicionar se faltar:**

- [x] Link "Editar informações" → `/(admin)/students/[id]/edit` (JÁ EXISTE)
- [ ] **CORRIGIR:** Link "Ver faturas" deve navegar para `/(admin)/invoices` com filtro por aluno (ou criar rota específica)
- [ ] **ADICIONAR:** Link "Ver progresso" deve navegar para tela de progresso do aluno (se existir)
- [ ] **ADICIONAR:** Link "Ver histórico de presença" deve navegar para histórico (se existir)

### 4. Classes List (`apps/mobile/app/(admin)/classes/index.tsx`)
**Verificar e adicionar se faltar:**

- [x] Link para detalhes da aula ao clicar no card (JÁ EXISTE)
- [x] Botão "+" para criar nova aula (JÁ EXISTE)
- [ ] **ADICIONAR:** Link de volta para dashboard (se não houver)

### 5. Class Details (`apps/mobile/app/(admin)/classes/[id].tsx`)
**Verificar e adicionar se faltar:**

- [x] Link de volta (JÁ EXISTE)
- [ ] **ADICIONAR:** Link para atribuir instrutor (quando implementado)
- [ ] **ADICIONAR:** Link para ver ocorrências da aula (se existir tela)

### 6. Finance Overview (`apps/mobile/app/(admin)/finance.tsx`)
**Verificar e adicionar se faltar:**

- [x] Link "Ver todas as faturas" → `/(admin)/invoices` (JÁ EXISTE)
- [ ] **ADICIONAR:** Link de volta para dashboard

### 7. Invoices List (`apps/mobile/app/(admin)/invoices/index.tsx`)
**Verificar e adicionar se faltar:**

- [x] Link para detalhes da fatura ao clicar no card (JÁ EXISTE)
- [ ] **ADICIONAR:** Link de volta para dashboard ou finance
- [ ] **ADICIONAR:** Link para filtrar por aluno (quando necessário)

### 8. Invoice Details (`apps/mobile/app/(admin)/invoices/[id].tsx`)
**Verificar e adicionar se faltar:**

- [x] Link de volta (JÁ EXISTE)
- [ ] **ADICIONAR:** Link para detalhes do aluno (quando aplicável) → `/(admin)/students/[profileId]`

### 9. Instructors List (`apps/mobile/app/(admin)/instructors/index.tsx`)
**Verificar e adicionar se faltar:**

- [x] Botão "+" para criar instrutor (JÁ EXISTE)
- [ ] **ADICIONAR:** Link para detalhes do instrutor ao clicar no card → `/(admin)/instructors/[id]`
- [ ] **ADICIONAR:** Link de volta para dashboard

### 10. Settings (`apps/mobile/app/(admin)/settings.tsx`)
**Verificar e adicionar se faltar:**

- [x] Link de volta (JÁ EXISTE)
- [ ] **ADICIONAR:** Link para editar perfil do admin → `/(admin)/profile/edit` (se necessário)

## Padrões de Implementação

### Para adicionar links em cards:
```tsx
<TouchableOpacity
  onPress={() => router.push('/(admin)/[route]' as any)}
  activeOpacity={0.7}
>
  {/* conteúdo do card */}
</TouchableOpacity>
```

### Para adicionar links em botões:
```tsx
<Button
  title="Ver detalhes"
  onPress={() => router.push('/(admin)/[route]' as any)}
  variant="secondary"
/>
```

### Para adicionar link de volta:
```tsx
<Header
  title="Título"
  showBackButton
  onBackPress={() => router.back()}
/>
```

## Checklist de Validação

Após implementar, validar:

1. [ ] Todos os cards clicáveis no dashboard navegam corretamente
2. [ ] Todas as listas têm botão de adicionar (quando aplicável)
3. [ ] Todas as telas de detalhes têm link de voltar
4. [ ] Links contextuais funcionam (ex: fatura → aluno)
5. [ ] Não há telas órfãs (todas são acessíveis)
6. [ ] Fluxos principais estão completos:
   - [ ] Dashboard → Alunos → Detalhes → Editar
   - [ ] Dashboard → Aulas → Detalhes
   - [ ] Dashboard → Financeiro → Faturas → Detalhes
   - [ ] Dashboard → Instrutores → Detalhes

## Prioridades

### Alta Prioridade (Fazer primeiro):
1. Adicionar link financeiro no dashboard
2. Tornar cards de alertas clicáveis no dashboard
3. Tornar aulas de hoje clicáveis no dashboard
4. Adicionar links contextuais em Student Details

### Média Prioridade:
5. Adicionar links de volta onde faltam
6. Adicionar link para detalhes do instrutor
7. Adicionar link aluno na fatura

### Baixa Prioridade:
8. Melhorar filtros e navegação avançada
9. Adicionar breadcrumbs (se necessário)

## Como Executar

1. Abrir cada arquivo listado
2. Verificar se os links marcados como "ADICIONAR" estão implementados
3. Implementar os que faltam seguindo os padrões acima
4. Testar navegação clicando em cada link
5. Marcar como concluído quando implementado

