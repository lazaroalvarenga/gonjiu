# 🎯 Estratégia: Próximos Passos - Visão do Aluno

**Data:** Janeiro 2025  
**Contexto:** Todas as telas principais implementadas com mocks, APIs parcialmente disponíveis

---

## 📊 Estado Atual

### ✅ APIs Disponíveis
- `/auth/*` - Autenticação completa
- `/check-ins/*` - Check-ins (GET, POST, validate)
- `/invoices/*` - Faturas (GET, GET/:id, PATCH)
- `/subscriptions` - Assinaturas (usado no useStudentHome)

### ❌ APIs Faltantes (Bloqueadores)
- `/class-occurrences/*` - **CRÍTICO** para aulas
- `/progress` ou `/graduations` - Progresso/graduações
- `/companies` - Para buscar pix_key

### ✅ Telas Implementadas (com mocks)
- Home, Faturas, Aulas, Progresso, Check-ins, Perfil

### ❌ Telas Faltantes
- `classes/[id].tsx` - Detalhes da aula (2-3 horas)

---

## 🎯 Recomendação: Estratégia Híbrida

### Fase 1: Completar Frontend (2-3 horas) ✅ **FAZER AGORA**

**Justificativa:**
- Completa 100% do frontend do aluno
- Baixo risco (apenas UI)
- Permite validação completa de UX
- Não bloqueia ninguém

**Ação:**
1. ✅ Criar `classes/[id].tsx` com dados mockados
2. ✅ Garantir navegação completa entre todas as telas
3. ✅ Validar fluxo completo de UX

**Resultado:** Frontend 100% completo e testável

---

### Fase 2: Integração Incremental (1-2 dias) 🔄 **DEPOIS**

**Justificativa:**
- Integra o que já tem API disponível
- Descobre problemas de integração cedo
- Mantém mocks apenas onde falta API
- Valida arquitetura de hooks

**Ação (por prioridade):**

#### 2.1 Integrar o que JÁ tem API (Alta Prioridade)
1. **Faturas** - API `/invoices` está pronta
   - Criar `useInvoices()` hook
   - Substituir mocks em `invoices.tsx` e `invoices/[id].tsx`
   - Buscar `pix_key` de `/companies` (se endpoint existir)

2. **Check-ins** - API `/check-ins` está pronta
   - Criar `useCheckIns()` hook
   - Substituir mocks em `check-ins.tsx`
   - Usar dados reais do `useStudentHome` também

3. **Home** - Parcialmente integrado
   - `useStudentHome` já busca dados reais
   - Garantir que fallback mock só acontece quando necessário
   - Integrar estatísticas reais

**Tempo:** 4-6 horas

#### 2.2 Manter Mocks onde falta API (Baixa Prioridade)
1. **Aulas** - Aguardar `/class-occurrences`
   - Manter mocks até API estar pronta
   - Criar hook `useClasses()` preparado para integração

2. **Progresso** - Aguardar `/progress` ou `/graduations`
   - Manter mocks até API estar pronta
   - Criar hook `useProgress()` preparado para integração

3. **Detalhes da Aula** - Aguardar `/class-occurrences/:id`
   - Manter mocks até API estar pronta

**Tempo:** 2-3 horas (preparar hooks, mas não integrar)

---

## 📋 Plano de Ação Recomendado

### **AGORA (Hoje):**
1. ✅ Criar `classes/[id].tsx` com mocks (2-3h)
2. ✅ Validar navegação completa (30min)
3. ✅ Testar fluxo completo de UX (30min)

**Total:** ~3-4 horas

### **DEPOIS (Próximos dias):**
1. ✅ Integrar Faturas com API real (2h)
2. ✅ Integrar Check-ins com API real (1h)
3. ✅ Refinar Home com dados reais (1h)
4. ✅ Preparar hooks para Aulas/Progresso (aguardar APIs) (2h)

**Total:** ~6 horas

---

## ⚖️ Comparação de Estratégias

### ❌ Opção A: Continuar só mockando
**Prós:**
- Avança rápido
- Completa todas as telas

**Contras:**
- Risco de retrabalho
- Não valida integração
- Pode criar expectativas erradas
- Não descobre problemas de API cedo

**Veredito:** ❌ Não recomendado - muito risco

---

### ❌ Opção B: Integrar tudo agora
**Prós:**
- Valida integração cedo
- Descobre problemas rapidamente

**Contras:**
- Bloqueado por APIs faltantes
- Frustrante ficar esperando
- Não completa o frontend
- Pode gerar trabalho incompleto

**Veredito:** ❌ Não recomendado - muito bloqueador

---

### ✅ Opção C: Híbrida (Recomendada)
**Prós:**
- Completa frontend primeiro (baixo risco)
- Integra o que já tem API (validação cedo)
- Mantém mocks onde falta API (não bloqueia)
- Melhor dos dois mundos

**Contras:**
- Precisa gerenciar dois estados (mocks + real)
- Pode ter código duplicado temporariamente

**Veredito:** ✅ **RECOMENDADO** - Balanceado e pragmático

---

## 🎯 Decisão Final

### **Recomendação:** Fase 1 AGORA + Fase 2 DEPOIS

**Por quê?**
1. **Completar frontend primeiro** garante que temos 100% da experiência visualizada
2. **Integrar incrementalmente** valida o que já funciona sem bloquear
3. **Manter mocks estratégicos** permite continuar desenvolvimento enquanto APIs são criadas
4. **Menor risco** de retrabalho e frustração

---

## 📊 Métricas de Sucesso

### Após Fase 1:
- ✅ 100% das telas do aluno criadas
- ✅ Navegação completa funcionando
- ✅ UX validável end-to-end

### Após Fase 2:
- ✅ Faturas e Check-ins integrados com API real
- ✅ Home usando dados reais quando disponíveis
- ✅ Hooks preparados para integração futura
- ✅ Mocks apenas onde falta API

---

## 🚀 Próxima Ação Imediata

**Criar `classes/[id].tsx` com dados mockados**

**Tempo estimado:** 2-3 horas  
**Bloqueadores:** Nenhum  
**Risco:** Baixo  
**Valor:** Alto (completa frontend)

---

**Última atualização:** Janeiro 2025

