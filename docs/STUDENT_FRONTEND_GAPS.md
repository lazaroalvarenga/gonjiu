# 🎯 O que falta para fechar a Visão do Aluno (Frontend)

**Data:** Janeiro 2025  
**Status Atual:** 🟡 ~85% Completo (com dados mockados)  
**Status Final Esperado:** 🟢 100% Completo (com dados reais)

---

## ⚠️ Regras de Negócio Importantes

### Aluno Sem Assinatura = Estado Inválido
**REGRA:** Um aluno **sempre** deve ter uma assinatura vinculada. Se um aluno não tiver assinatura, isso é um **erro do sistema** que precisa ser corrigido pela administração.

**Tratamento no Frontend:**
- ✅ Mostrar como erro (vermelho), não como status normal
- ✅ Mensagem clara indicando que é um erro
- ✅ Orientar aluno a entrar em contato com a administração
- ✅ Bloquear check-in quando não há assinatura

---

## ✅ O que JÁ está implementado

### Telas Completas (com dados mockados):
1. **Home** (`home.tsx`) ✅
   - Estatísticas rápidas
   - Notificações/alertas
   - Próxima aula com check-in
   - Ações rápidas
   - Aulas da semana

2. **Faturas** (`invoices.tsx` + `invoices/[id].tsx`) ✅
   - Lista com filtros
   - Detalhes completos
   - Copiar PIX
   - Placeholder QR Code

3. **Aulas** (`classes.tsx`) ✅
   - Navegação temporal
   - Indicadores de check-in
   - Badges de status

4. **Progresso** (`progress.tsx`) ✅
   - Graduação atual
   - Estatísticas mensais
   - Gráfico de presença
   - Histórico de graduações

5. **Check-ins** (`check-ins.tsx`) ✅
   - Histórico completo
   - Filtros
   - Estatísticas

6. **Perfil** (`profile/edit.tsx`) ✅
   - Avatar editável
   - Informações do perfil
   - Logout

---

## ❌ O que FALTA implementar

### 1. Tela de Detalhes da Aula 🔴 **PRIORIDADE ALTA**

**Arquivo:** `apps/mobile/app/(student)/classes/[id].tsx`

**O que deve ter:**
- [ ] Informações completas da aula
  - Nome, descrição, horário, data
  - Professor (se disponível)
  - Local (se disponível)
- [ ] Status de check-in
  - Botão de check-in (se aplicável)
  - Indicador se já fez check-in
  - Horário do check-in (se realizado)
- [ ] Lista de alunos presentes (opcional, se permitido)
- [ ] Histórico de presenças nesta aula específica
- [ ] Navegação para próxima/anterior aula

**Prioridade:** 🔴 **ALTA** - Completa a experiência de visualização de aulas

**Tempo estimado:** 2-3 horas

---

### 2. Integração com API Real 🔴 **PRIORIDADE CRÍTICA**

**Status:** Todas as telas estão com dados mockados

**O que precisa ser feito:**

#### 2.1 Home (`home.tsx`)
- [ ] Substituir `useStudentHome` para usar dados reais
- [ ] Integrar estatísticas reais da API
- [ ] Integrar notificações/alertas reais
- [ ] Conectar check-in com API real

**Hook necessário:** `useStudentHome` já existe, precisa garantir que busca dados reais

#### 2.2 Faturas (`invoices.tsx`)
- [ ] Criar hook `useInvoices()` que busca da API `/invoices`
- [ ] Substituir `MOCK_INVOICES` por dados reais
- [ ] Buscar chave PIX da company (atualmente mockada)

**Hook necessário:** `apps/mobile/hooks/useInvoices.tsx`

#### 2.3 Detalhes da Fatura (`invoices/[id].tsx`)
- [ ] Buscar fatura específica da API `/invoices/:id`
- [ ] Integrar chave PIX real da company
- [ ] Implementar QR Code PIX funcional (quando API estiver pronta)

**Hook necessário:** `apps/mobile/hooks/useInvoice.tsx`

#### 2.4 Aulas (`classes.tsx`)
- [ ] Criar hook `useClasses()` que busca da API `/class-occurrences`
- [ ] Substituir `MOCK_CLASSES` por dados reais
- [ ] Integrar status de check-in real

**Hook necessário:** `apps/mobile/hooks/useClasses.tsx`

#### 2.5 Detalhes da Aula (`classes/[id].tsx` - quando criada)
- [ ] Buscar aula específica da API `/class-occurrences/:id`
- [ ] Integrar check-ins reais
- [ ] Buscar lista de presentes (se endpoint existir)

**Hook necessário:** `apps/mobile/hooks/useClassOccurrence.tsx`

#### 2.6 Progresso (`progress.tsx`)
- [ ] Criar hook `useProgress()` que busca da API `/progress` ou `/graduations`
- [ ] Substituir `MOCK_CURRENT_GRADUATION` por dados reais
- [ ] Substituir `MOCK_GRADUATION_HISTORY` por dados reais
- [ ] Integrar estatísticas reais de check-ins

**Hook necessário:** `apps/mobile/hooks/useProgress.tsx`

**Endpoint necessário:** `GET /progress` ou `/graduations` (ainda não implementado na API)

#### 2.7 Check-ins (`check-ins.tsx`)
- [ ] Usar hook existente ou criar `useCheckIns()` que busca da API `/check-ins`
- [ ] Substituir `MOCK_CHECK_INS` por dados reais
- [ ] Integrar filtros com dados reais

**Hook necessário:** `apps/mobile/hooks/useCheckIns.tsx` (pode usar dados de `useStudentHome`)

**Prioridade:** 🔴 **CRÍTICA** - Sem isso, o app não funciona em produção

**Tempo estimado:** 1-2 dias (dependendo da disponibilidade das APIs)

---

### 3. Melhorias e Polimento 🟡 **PRIORIDADE MÉDIA**

#### 3.1 QR Code PIX Funcional
- [ ] Implementar geração de QR Code PIX real
- [ ] Integrar com biblioteca de QR Code (ex: `react-native-qrcode-svg`)
- [ ] Substituir placeholder em `invoices/[id].tsx`

**Tempo estimado:** 1-2 horas

#### 3.2 Comprovante de Pagamento
- [ ] Mostrar comprovante quando fatura está paga
- [ ] Download/compartilhamento de comprovante (futuro)

**Tempo estimado:** 1 hora

#### 3.3 Melhorias de UX
- [ ] Loading states mais refinados
- [ ] Empty states mais informativos
- [ ] Error handling mais robusto
- [ ] Pull-to-refresh em todas as listas
- [ ] Skeleton loaders (opcional, mas melhora UX)

**Tempo estimado:** 2-3 horas

---

## 📊 Resumo por Prioridade

### 🔴 **P0 - Crítico (Bloqueador)**
1. **Integração com API Real** - Sem isso, app não funciona
   - Tempo: 1-2 dias
   - Dependências: APIs precisam estar prontas

### 🟡 **P1 - Importante (Melhora experiência)**
2. **Tela de Detalhes da Aula** - Completa funcionalidade
   - Tempo: 2-3 horas
   - Dependências: Nenhuma (pode usar mocks inicialmente)

### 🟢 **P2 - Desejável (Polimento)**
3. **QR Code PIX Funcional** - Diferencial
   - Tempo: 1-2 horas
   - Dependências: Biblioteca de QR Code

4. **Melhorias de UX** - Toque final
   - Tempo: 2-3 horas
   - Dependências: Nenhuma

---

## 🎯 Checklist Final

### Para considerar "Visão do Aluno Fechada":

**Frontend:**
- [x] Todas as telas principais criadas
- [ ] Tela de detalhes da aula criada
- [ ] Todas as telas integradas com API real
- [ ] QR Code PIX funcional
- [ ] Loading/Error states adequados
- [ ] Navegação fluida entre telas

**Backend (dependências):**
- [ ] Endpoint `/invoices` funcionando
- [ ] Endpoint `/class-occurrences` funcionando
- [ ] Endpoint `/check-ins` funcionando
- [ ] Endpoint `/progress` ou `/graduations` funcionando
- [ ] Endpoint `/companies` retornando `pix_key`

---

## ⏱️ Estimativa Total

**Para fechar 100% a visão do aluno no frontend:**

- **P0 (Crítico):** 1-2 dias
- **P1 (Importante):** 2-3 horas
- **P2 (Polimento):** 3-5 horas

**Total:** ~2-3 dias de trabalho (assumindo que as APIs estejam prontas)

---

## 🚀 Próximos Passos Recomendados

1. **Primeiro:** Verificar se todas as APIs necessárias estão implementadas
2. **Segundo:** Criar hooks para buscar dados reais
3. **Terceiro:** Substituir mocks por dados reais em todas as telas
4. **Quarto:** Criar tela de detalhes da aula
5. **Quinto:** Implementar QR Code PIX
6. **Sexto:** Polimento e melhorias de UX

---

**Última atualização:** Janeiro 2025

