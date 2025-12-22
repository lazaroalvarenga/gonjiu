# 🎯 Próximos Passos do MVP

**Data:** Janeiro 2025  
**Status Atual:** Visão do Aluno 100% ✅ | Visão Admin 20% 🔴

---

## 📊 Situação Atual

### ✅ O que está pronto
- **Visão do Aluno**: 100% completa com todas as integrações
  - Home, Faturas, Aulas, Check-ins, Progresso, Perfil
  - Todas as telas funcionando com dados reais da API
  - 9 hooks criados e funcionais
  - Corner cases implementados

- **API Backend (Student)**: 90% completo
  - Autenticação, Faturas, Check-ins, Aulas, Progresso
  - Todas as rotas necessárias para aluno funcionando

- **Infraestrutura**: 100% completo
  - Banco de dados, RLS, Migrations
  - Scripts de teste

### 🔴 O que falta

#### 1. Visão Admin (20% → 100%)
**Status:** Apenas dashboard básico e telas de criação (não testadas)

**O que precisa:**
- ✅ Dashboard com estatísticas reais
- ✅ CRUD completo de Alunos (listar, editar, excluir)
- ✅ CRUD completo de Aulas (listar, editar, excluir)
- ✅ CRUD completo de Produtos/Preços (listar, editar, excluir)
- ✅ Gerenciamento de Assinaturas
- ✅ Gerenciamento de Faturas (quitar, filtrar, buscar)

#### 2. Visão Guardian (0%)
**Status:** Não iniciado
**Prioridade:** Média (pode vir depois)

---

## 🎯 Recomendação: Focar na Visão Admin

### Por quê?
1. **Core do MVP**: Admin precisa gerenciar alunos, aulas e produtos
2. **Bloqueador**: Sem admin funcional, não dá para operar o sistema
3. **Alto impacto**: Permite testar o sistema end-to-end
4. **Base sólida**: API já tem muitas rotas, só falta frontend

### Ordem de Implementação Sugerida

#### Fase 1: CRUD de Alunos (1-2 dias) 🔴 **ALTA PRIORIDADE**
**Por quê começar aqui:**
- É o fluxo mais básico e crítico
- Admin precisa cadastrar alunos para o sistema funcionar
- Já existe tela de criação (`students/new.tsx`), só falta listar/editar

**Tarefas:**
1. ✅ Verificar se API `/profiles` tem rotas admin (GET lista, PATCH, DELETE)
2. ✅ Criar tela `apps/mobile/app/(admin)/students/index.tsx` (listagem)
3. ✅ Criar tela `apps/mobile/app/(admin)/students/[id].tsx` (detalhes/edição)
4. ✅ Criar hook `useStudents.tsx` (listar alunos)
5. ✅ Criar hook `useStudent.tsx` (detalhes de um aluno)
6. ✅ Atualizar dashboard com link para alunos
7. ✅ Testar fluxo completo: criar → listar → editar → visualizar

**Arquivos a criar/modificar:**
- `apps/mobile/app/(admin)/students/index.tsx` (nova)
- `apps/mobile/app/(admin)/students/[id].tsx` (nova)
- `apps/mobile/hooks/useStudents.tsx` (nova)
- `apps/mobile/hooks/useStudent.tsx` (nova)
- `apps/mobile/app/(admin)/dashboard.tsx` (atualizar com cards/links)
- `apps/mobile/app/(admin)/_layout.tsx` (adicionar rotas)

#### Fase 2: Dashboard Admin (1 dia) 🟡 **MÉDIA PRIORIDADE**
**Tarefas:**
1. ✅ Estatísticas: total de alunos, aulas hoje, faturas pendentes
2. ✅ Cards clicáveis para navegar para cada seção
3. ✅ Lista rápida de ações (últimos alunos cadastrados, próximas aulas)
4. ✅ Integrar com hooks existentes

**Arquivos a modificar:**
- `apps/mobile/app/(admin)/dashboard.tsx` (reescrever completamente)

#### Fase 3: CRUD de Aulas (2-3 dias) 🔴 **ALTA PRIORIDADE**
**Tarefas:**
1. ✅ Verificar API `/classes` e `/class-occurrences`
2. ✅ Criar tela de listagem de aulas
3. ✅ Criar tela de criação/edição de aula
4. ✅ Criar tela de detalhes da aula (com ocorrências)
5. ✅ Criar hooks necessários
6. ✅ Integrar com dashboard

**Arquivos a criar/modificar:**
- `apps/mobile/app/(admin)/classes/index.tsx` (nova)
- `apps/mobile/app/(admin)/classes/[id].tsx` (nova)
- `apps/mobile/app/(admin)/classes/new.tsx` (verificar se funciona)
- `apps/mobile/hooks/useAdminClasses.tsx` (nova)
- `apps/mobile/hooks/useAdminClass.tsx` (nova)

#### Fase 4: CRUD de Produtos/Preços (1-2 dias) 🟡 **MÉDIA PRIORIDADE**
**Tarefas:**
1. ✅ Verificar API `/products` e `/prices`
2. ✅ Criar tela de listagem
3. ✅ Criar tela de edição
4. ✅ Criar hooks necessários

**Arquivos a criar/modificar:**
- `apps/mobile/app/(admin)/products/index.tsx` (nova)
- `apps/mobile/app/(admin)/products/[id].tsx` (nova)
- `apps/mobile/app/(admin)/products/new.tsx` (verificar se funciona)
- `apps/mobile/hooks/useProducts.tsx` (nova)
- `apps/mobile/hooks/useProduct.tsx` (nova)

#### Fase 5: Gerenciamento de Faturas (1 dia) 🟡 **MÉDIA PRIORIDADE**
**Tarefas:**
1. ✅ Criar tela de listagem de faturas (admin)
2. ✅ Filtros: pendentes, vencidas, pagas
3. ✅ Ação de quitar fatura
4. ✅ Busca por aluno

**Arquivos a criar:**
- `apps/mobile/app/(admin)/invoices.tsx` (nova)
- `apps/mobile/hooks/useAdminInvoices.tsx` (nova)

#### Fase 6: Gerenciamento de Assinaturas (1 dia) 🟡 **BAIXA PRIORIDADE**
**Tarefas:**
1. ✅ Listar assinaturas
2. ✅ Ver detalhes
3. ✅ Cancelar/reativar (se necessário)

---

## 📋 Checklist de Implementação

### Antes de começar
- [ ] Verificar quais rotas API já existem para admin
- [ ] Testar rotas existentes com Postman/Insomnia
- [ ] Documentar rotas faltantes (se houver)

### Durante implementação
- [ ] Criar hooks seguindo padrão dos hooks do aluno
- [ ] Usar componentes UI existentes (@gonjiu/ui)
- [ ] Implementar loading/error states
- [ ] Adicionar validações de formulário
- [ ] Testar fluxo completo

### Após implementação
- [ ] Atualizar documentação
- [ ] Testar end-to-end
- [ ] Verificar corner cases

---

## 🚀 Próximo Passo Imediato

**Recomendação:** Começar pela **Fase 1: CRUD de Alunos**

**Por quê:**
1. É o mais crítico para o MVP funcionar
2. Já existe tela de criação, só falta listar/editar
3. API provavelmente já tem as rotas necessárias
4. É o fluxo mais simples para validar o padrão

**Primeira tarefa:**
1. Verificar rotas API `/profiles` para admin
2. Se existirem, criar tela de listagem
3. Se não existirem, criar rotas primeiro

---

## 📊 Estimativa

| Fase | Tempo | Prioridade |
|------|-------|------------|
| Fase 1: CRUD Alunos | 1-2 dias | 🔴 Alta |
| Fase 2: Dashboard | 1 dia | 🟡 Média |
| Fase 3: CRUD Aulas | 2-3 dias | 🔴 Alta |
| Fase 4: CRUD Produtos | 1-2 dias | 🟡 Média |
| Fase 5: Faturas Admin | 1 dia | 🟡 Média |
| **Total** | **6-9 dias** | |

---

## 🎯 Meta Final

**MVP Completo quando:**
- ✅ Admin consegue cadastrar alunos, aulas e produtos
- ✅ Admin consegue gerenciar faturas
- ✅ Aluno consegue fazer check-in e ver suas informações
- ✅ Sistema gera faturas automaticamente
- ✅ Fluxo end-to-end funcionando

**Status atual:** ~60% do caminho percorrido 🟢

