# 📱 Análise Profunda: Visão do Aluno - MVP Gonjiu

**Data:** Janeiro 2025  
**Objetivo:** Definir escopo completo da experiência do aluno para competir com BJJ Control, JoinMaat e similares  
**Status:** 🟡 Em Implementação

---

## 🎯 Objetivo Estratégico

A visão do aluno deve ser **completa, intuitiva e motivadora**, permitindo que o aluno:
- Tenha clareza total sobre seu status financeiro e de treino
- Veja seu progresso de forma clara e motivadora
- Faça check-in de forma simples e rápida
- Acompanhe suas aulas e presenças
- Sinta-se engajado e parte da comunidade

---

## 📊 Análise Competitiva

### BJJ Control
**Pontos Fortes:**
- Dashboard com métricas claras
- Histórico de graduações visual
- Check-in rápido
- Notificações de aulas

**Pontos Fracos:**
- UX um pouco datada
- Navegação confusa em alguns pontos

### JoinMaat
**Pontos Fortes:**
- Design moderno
- Gamificação (badges, conquistas)
- Comunidade integrada

**Pontos Fracos:**
- Muitas features podem distrair
- Complexidade desnecessária para MVP

### Nossa Proposta (Gonjiu MVP)
**Diferenciais:**
- ✅ Foco em clareza e simplicidade
- ✅ Design moderno inspirado em Uber (Base Web)
- ✅ Experiência mobile-first
- ✅ Informações críticas sempre visíveis
- ✅ Sem distrações - apenas o essencial

---

## 🗺️ Mapa de Telas e Funcionalidades

### 1. **Home (Dashboard)** ✅ Implementado (parcialmente)
**Status:** 🟡 Funcional, mas pode melhorar

**O que deve ter:**
- ✅ Saudação personalizada
- ✅ Status da assinatura (badge visual)
- ✅ Próxima aula (card destacado)
- ✅ Botão de check-in rápido
- ✅ Ações rápidas (Faturas, Aulas, Progresso)
- ✅ Aulas da semana (resumo)
- ⚠️ **FALTA:** Estatísticas rápidas (presenças do mês, frequência)
- ⚠️ **FALTA:** Notificações/avisos importantes (fatura vencida, aula cancelada)

**Melhorias necessárias:**
- Adicionar card de estatísticas rápidas
- Adicionar seção de notificações/avisos
- Melhorar visualização de status da assinatura

---

### 2. **Faturas** ✅ Implementado (básico)
**Status:** 🟡 Funcional, mas incompleto

**O que deve ter:**
- ✅ Lista de faturas
- ✅ Status visual (paga, pendente, vencida)
- ✅ Filtros (todas, pendentes, pagas)
- ✅ Chave PIX para copiar
- ⚠️ **FALTA:** Detalhes da fatura (modal/tela)
- ⚠️ **FALTA:** Histórico de pagamentos
- ⚠️ **FALTA:** QR Code PIX (opcional, mas seria diferencial)
- ⚠️ **FALTA:** Comprovante de pagamento (quando pago)

**Melhorias necessárias:**
- Tela de detalhes da fatura
- Adicionar QR Code PIX
- Mostrar comprovante quando disponível

---

### 3. **Aulas** ✅ Implementado (básico)
**Status:** 🟡 Funcional, mas incompleto

**O que deve ter:**
- ✅ Lista de aulas agendadas
- ✅ Agrupamento por data
- ✅ Informações da aula (nome, horário, descrição)
- ⚠️ **FALTA:** Navegação por semana/mês
- ⚠️ **FALTA:** Indicador de check-in realizado
- ⚠️ **FALTA:** Filtros (todas, esta semana, este mês)
- ⚠️ **FALTA:** Detalhes da aula (modal/tela)
- ⚠️ **FALTA:** Histórico de presenças na aula

**Melhorias necessárias:**
- Adicionar navegação temporal (semana anterior/próxima)
- Mostrar status de check-in em cada aula
- Tela de detalhes da aula

---

### 4. **Progresso** ✅ Implementado (básico)
**Status:** 🟡 Funcional, mas incompleto

**O que deve ter:**
- ✅ Graduação atual (visual da faixa)
- ✅ Histórico de graduações
- ✅ Estatísticas de presença (semana atual)
- ⚠️ **FALTA:** Gráfico de presença (mensal/anual)
- ⚠️ **FALTA:** Estatísticas detalhadas (total de aulas, frequência %)
- ⚠️ **FALTA:** Timeline de progresso
- ⚠️ **FALTA:** Metas e conquistas (opcional para MVP)
- ⚠️ **FALTA:** Histórico completo de check-ins

**Melhorias necessárias:**
- Adicionar gráfico de presença
- Estatísticas mais detalhadas
- Timeline visual de progresso

---

### 5. **Perfil** ✅ Implementado
**Status:** 🟢 Completo

**O que tem:**
- ✅ Avatar editável
- ✅ Informações do perfil
- ✅ Logout

**O que pode melhorar (futuro):**
- Edição de dados pessoais
- Preferências de notificação

---

## 🆕 Telas e Funcionalidades Faltantes

### 6. **Detalhes da Fatura** ❌ Não implementado
**Prioridade:** 🟡 Média

**O que deve ter:**
- Valor e status
- Data de vencimento
- Data de pagamento (se pago)
- Chave PIX
- QR Code PIX
- Comprovante (se disponível)
- Histórico de tentativas de pagamento

---

### 7. **Detalhes da Aula** ❌ Não implementado
**Prioridade:** 🟡 Média

**O que deve ter:**
- Informações completas da aula
- Horário e data
- Professor (se disponível)
- Lista de alunos presentes (se permitido)
- Botão de check-in (se aplicável)
- Histórico de presenças nesta aula

---

### 8. **Histórico de Check-ins** ❌ Não implementado
**Prioridade:** 🟢 Alta

**O que deve ter:**
- Lista completa de check-ins
- Filtros por data
- Estatísticas (total, frequência)
- Gráfico de frequência

---

## 🎨 Componentes Necessários

### Componentes de UI
- ✅ `Header` - Já existe
- ✅ `Avatar` - Já existe
- ✅ `Button` - Já existe
- ✅ `Input` - Já existe
- ✅ `LoadingBar` - Já existe
- ⚠️ **FALTA:** `Card` - Componente genérico para cards
- ⚠️ **FALTA:** `Badge` - Para status e labels
- ⚠️ **FALTA:** `EmptyState` - Para estados vazios
- ⚠️ **FALTA:** `StatCard` - Para estatísticas
- ⚠️ **FALTA:** `Timeline` - Para histórico de graduações
- ⚠️ **FALTA:** `Chart` - Para gráficos simples

### Componentes Específicos do Aluno
- ⚠️ **FALTA:** `InvoiceCard` - Card de fatura
- ⚠️ **FALTA:** `ClassCard` - Card de aula
- ⚠️ **FALTA:** `GraduationCard` - Card de graduação
- ⚠️ **FALTA:** `CheckInButton` - Botão de check-in
- ⚠️ **FALTA:** `SubscriptionStatusBadge` - Badge de status da assinatura

---

## 📱 Fluxos Principais

### Fluxo 1: Check-in
1. Aluno abre app → Home
2. Vê próxima aula
3. Clica em "Fazer check-in"
4. Sistema valida assinatura
5. Confirma check-in
6. Atualiza UI

**Status:** ✅ Implementado

---

### Fluxo 2: Ver Faturas e Pagar
1. Aluno abre app → Faturas
2. Vê lista de faturas
3. Clica em fatura pendente
4. Vê detalhes (incluindo PIX)
5. Copia chave PIX ou escaneia QR Code
6. Paga no app do banco
7. (Futuro) Confirma pagamento

**Status:** 🟡 Parcial - Falta tela de detalhes

---

### Fluxo 3: Acompanhar Progresso
1. Aluno abre app → Progresso
2. Vê graduação atual
3. Vê estatísticas de presença
4. Vê histórico de graduações
5. Vê gráfico de frequência

**Status:** 🟡 Parcial - Falta gráficos e estatísticas detalhadas

---

## 🎯 Priorização para MVP

### P0 - Crítico (Já implementado ou em andamento)
- ✅ Home com informações essenciais
- ✅ Check-in funcional
- ✅ Lista de faturas
- ✅ Lista de aulas
- ✅ Progresso básico

### P1 - Importante (Implementar agora)
- [ ] Melhorias na Home (estatísticas rápidas)
- [ ] Detalhes da fatura
- [ ] QR Code PIX
- [ ] Navegação temporal em Aulas
- [ ] Gráfico de presença em Progresso

### P2 - Desejável (Pós-MVP)
- [ ] Notificações push
- [ ] Comprovante de pagamento
- [ ] Metas e conquistas
- [ ] Comunidade/chat

---

## 📊 Métricas de Sucesso

### Métricas de Engajamento
- Taxa de check-in (alunos que fazem check-in regularmente)
- Frequência de uso do app
- Tempo médio na sessão

### Métricas de Negócio
- Redução de inadimplência
- Aumento de pagamentos via PIX
- Redução de perguntas sobre status financeiro

---

## 🚀 Próximos Passos

1. ✅ **Análise completa** (este documento)
2. ⏳ **Implementar componentes faltantes**
3. ⏳ **Melhorar telas existentes**
4. ⏳ **Criar telas de detalhes**
5. ⏳ **Adicionar gráficos e estatísticas**
6. ⏳ **Testes de usabilidade**
7. ⏳ **Refinamento baseado em feedback**

---

## 📝 Notas de Implementação

### Dados Mockados
Todas as telas devem funcionar com dados mockados inicialmente. Isso permite:
- Desenvolvimento paralelo (frontend e backend)
- Testes de UX sem depender de API
- Demonstrações para stakeholders

### Migração para Dados Reais
Quando a API estiver pronta, criar hooks específicos:
- `useInvoices()` - Substituir mock em `invoices.tsx`
- `useClasses()` - Substituir mock em `classes.tsx`
- `useProgress()` - Substituir mock em `progress.tsx`
- `useStudentStats()` - Para estatísticas da home

---

**Última atualização:** Janeiro 2025

