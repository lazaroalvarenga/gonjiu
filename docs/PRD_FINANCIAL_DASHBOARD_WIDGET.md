# PRD: Widget Financeiro Avançado para Dashboard Admin

## 📋 Sumário Executivo

Este documento descreve a substituição do card "Status Financeiro" atual por um widget financeiro avançado inspirado em dashboards modernos de gestão. O novo widget fornecerá uma visão mais rica e acionável da saúde financeira do negócio, incluindo métricas comparativas, tendências e breakdown detalhado por status.

**Status**: 🟡 Em Planejamento  
**Prioridade**: Alta  
**Estimativa**: 6-8 horas de desenvolvimento

---

## 🎯 Objetivos

### Objetivos de Negócio
- **Visão estratégica**: Fornecer insights financeiros imediatos e acionáveis
- **Tomada de decisão**: Facilitar identificação rápida de tendências e problemas
- **Comparação temporal**: Entender evolução mês a mês do negócio
- **Profissionalismo**: Interface moderna alinhada com apps de gestão de referência

### Objetivos do Usuário (Admin/Gestor)
- Ver receita total do mês atual de forma destacada
- Comparar com mês anterior (crescimento/declínio)
- Entender breakdown por status (Pagas, Pendentes, Vencidas)
- Identificar rapidamente problemas (ex: aumento de vencidas)
- Acessar detalhes com um toque

---

## 🔍 Análise do Widget de Referência

### Elementos Identificados na Imagem

**1. Header com Ícone e Título**
- Ícone circular com símbolo (gráfico/relógio)
- Título: "Total Estimate" (equivalente: "Receita Total")

**2. Valor Principal**
- Valor grande e destacado: $9.238K
- Indicador de tendência: +43% (verde, com ícone de gráfico)
- Texto descritivo: "You've improved your estimate by $2,382 compared to last month"

**3. Breakdown por Status (3 colunas)**
- **Accepted**: $5.384K, +10% (verde)
- **Pending**: $5.384K, -12% (vermelho)
- **Cancelled**: $5.384K, +1% (verde)

**4. Design**
- Layout limpo e minimalista
- Cores semânticas (verde = positivo, vermelho = negativo)
- Tipografia hierárquica clara
- Espaçamento generoso

### Adaptação para o Contexto Gonjiu

**Mapeamento:**
- **Total Estimate** → **Receita Total do Mês**
- **Accepted** → **Faturas Pagas**
- **Pending** → **Faturas Pendentes**
- **Cancelled** → **Faturas Vencidas** (ou podemos usar outro status)

**Métricas Adicionais Necessárias:**
- Receita do mês anterior (para comparação)
- Valores em reais (R$)
- Percentual de variação mês a mês
- Valores absolutos de cada status

---

## 📐 Especificações Técnicas

### 1. Estrutura do Widget

```
┌─────────────────────────────────────────┐
│  [Ícone]  Receita Total do Mês          │
│                                          │
│  R$ 9.238,00        [+43%]              │
│  Melhorou R$ 2.382 em relação           │
│  ao mês anterior                         │
│                                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│  │ Pagas    │ │Pendentes │ │ Vencidas │ │
│  │ R$ 5.384 │ │ R$ 3.200 │ │ R$ 654   │ │
│  │  +10%    │ │  -12%    │ │  +5%     │ │
│  └──────────┘ └──────────┘ └──────────┘ │
│                                          │
│  [Ver detalhes →]                        │
└─────────────────────────────────────────┘
```

### 2. Componentes Visuais

**Header:**
- Ícone circular com fundo laranja/amarelo
- Ícone: gráfico de pizza ou relógio
- Título: "Receita Total do Mês" ou "Total Financeiro"

**Valor Principal:**
- Valor grande (fonte 32-36px, bold)
- Badge de variação percentual:
  - Verde: crescimento positivo
  - Vermelho: declínio
  - Cinza: sem variação
- Texto descritivo abaixo do valor
- Ícone de tendência (seta para cima/baixo)

**Breakdown (3 colunas):**
- Cada coluna mostra:
  - Título do status
  - Valor em reais
  - Percentual de variação (com cor semântica)
- Layout responsivo (pode empilhar em telas menores)

**Ação:**
- Link/botão "Ver detalhes" ou "Ver faturas"
- Navega para tela de financeiro

### 3. Dados Necessários

**Métricas do Mês Atual:**
- `monthlyRevenue`: Receita total do mês (faturas pagas)
- `paidInvoices`: Quantidade de faturas pagas
- `paidRevenue`: Valor total de faturas pagas
- `openInvoices`: Quantidade de faturas pendentes
- `pendingRevenue`: Valor total de faturas pendentes
- `overdueInvoices`: Quantidade de faturas vencidas
- `overdueRevenue`: Valor total de faturas vencidas

**Métricas do Mês Anterior (para comparação):**
- `previousMonthRevenue`: Receita do mês anterior
- `previousMonthPaidRevenue`: Faturas pagas no mês anterior
- `previousMonthPendingRevenue`: Faturas pendentes no mês anterior
- `previousMonthOverdueRevenue`: Faturas vencidas no mês anterior

**Cálculos:**
- Variação percentual: `((atual - anterior) / anterior) * 100`
- Diferença absoluta: `atual - anterior`
- Formatação: valores em R$ (BRL)

### 4. API Endpoint

**Modificar**: `GET /reports/dashboard`

**Adicionar campos ao response:**
```typescript
{
  // ... campos existentes
  monthlyRevenue: number; // já existe
  previousMonthRevenue: number; // NOVO
  paidRevenue: number; // NOVO - valor total de faturas pagas este mês
  pendingRevenue: number; // NOVO - valor total de faturas pendentes
  overdueRevenue: number; // NOVO - valor total de faturas vencidas
  previousMonthPaidRevenue: number; // NOVO
  previousMonthPendingRevenue: number; // NOVO
  previousMonthOverdueRevenue: number; // NOVO
}
```

**Lógica de cálculo:**
1. Mês atual: faturas pagas no mês corrente
2. Mês anterior: faturas pagas no mês anterior
3. Comparar valores e calcular variações
4. Para cada status (paid, open, overdue), calcular valores e variações

---

## 🎨 Design e UX

### Princípios de Design
- **Hierarquia visual clara**: Valor principal em destaque
- **Cores semânticas**: Verde (positivo), Vermelho (negativo), Cinza (neutro)
- **Espaçamento generoso**: Respiração entre elementos
- **Tipografia escalável**: Tamanhos diferentes para hierarquia
- **Feedback visual**: Indicadores de tendência claros

### Componentes UI Necessários

**1. FinancialWidgetCard** (novo componente)
- Container principal do widget
- Layout responsivo
- Suporte a toque para navegação

**2. MetricBadge** (novo componente)
- Badge de variação percentual
- Cores dinâmicas baseadas em sinal
- Ícone de tendência (seta)

**3. StatusBreakdown** (novo componente)
- Grid de 3 colunas
- Cada coluna: título, valor, variação
- Responsivo (empilha em mobile)

### Especificações de Cores

**Variação Positiva:**
- Cor: `#10B981` (verde)
- Ícone: seta para cima
- Background: `#ECFDF5` (verde claro)

**Variação Negativa:**
- Cor: `#EF4444` (vermelho)
- Ícone: seta para baixo
- Background: `#FEF2F2` (vermelho claro)

**Variação Neutra:**
- Cor: `#6B7280` (cinza)
- Ícone: linha horizontal
- Background: `#F3F4F6` (cinza claro)

### Layout Responsivo

**Desktop/Tablet:**
- Widget em largura total
- Breakdown em 3 colunas lado a lado
- Espaçamento generoso

**Mobile:**
- Widget em largura total
- Breakdown pode empilhar (1 coluna) ou manter 3 colunas menores
- Valores ajustados para legibilidade

---

## 📊 Métricas e Cálculos

### Fórmulas

**1. Variação Percentual da Receita Total:**
```
variação = ((receitaAtual - receitaAnterior) / receitaAnterior) * 100
```

**2. Diferença Absoluta:**
```
diferença = receitaAtual - receitaAnterior
```

**3. Variação por Status:**
```
variaçãoPaid = ((paidRevenueAtual - paidRevenueAnterior) / paidRevenueAnterior) * 100
variaçãoPending = ((pendingRevenueAtual - pendingRevenueAnterior) / pendingRevenueAnterior) * 100
variaçãoOverdue = ((overdueRevenueAtual - overdueRevenueAnterior) / overdueRevenueAnterior) * 100
```

### Casos Especiais

**Primeiro mês (sem mês anterior):**
- Mostrar "Sem dados do mês anterior"
- Não mostrar variação percentual
- Mostrar apenas valores atuais

**Valor zero no mês anterior:**
- Se anterior = 0 e atual > 0: mostrar "+∞%" ou "Novo"
- Se anterior = 0 e atual = 0: mostrar "0%" ou "-"

**Divisão por zero:**
- Tratar casos onde mês anterior = 0
- Mostrar indicador apropriado

---

## 🔧 Implementação

### Fase 1: Backend (API)

**Arquivo**: `apps/api/src/routes/reports.ts`

**Modificações:**
1. Adicionar cálculo de receita do mês anterior
2. Adicionar cálculo de valores por status (paid, pending, overdue)
3. Adicionar cálculo de valores do mês anterior por status
4. Retornar novos campos no response

**Código exemplo:**
```typescript
// Calcular mês anterior
const previousMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
const previousMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);

// Receita do mês anterior
const previousMonthRevenue = invoices
  ?.filter(
    (i) =>
      i.status === 'paid' &&
      i.paid_at &&
      new Date(i.paid_at) >= previousMonth &&
      new Date(i.paid_at) <= previousMonthEnd
  )
  .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;

// Valores por status (mês atual)
const paidRevenue = invoices
  ?.filter((i) => i.status === 'paid' && /* mês atual */)
  .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;

// ... similar para pending e overdue
```

### Fase 2: Frontend (Mobile)

**Arquivo**: `apps/mobile/app/(admin)/dashboard.tsx`

**Componentes a criar:**
1. `FinancialWidget.tsx` - Componente principal do widget
2. `MetricBadge.tsx` - Badge de variação percentual
3. `StatusBreakdown.tsx` - Grid de breakdown por status

**Estrutura:**
```tsx
<FinancialWidget
  monthlyRevenue={metrics.monthlyRevenue}
  previousMonthRevenue={metrics.previousMonthRevenue}
  paidRevenue={metrics.paidRevenue}
  pendingRevenue={metrics.pendingRevenue}
  overdueRevenue={metrics.overdueRevenue}
  previousMonthPaidRevenue={metrics.previousMonthPaidRevenue}
  previousMonthPendingRevenue={metrics.previousMonthPendingRevenue}
  previousMonthOverdueRevenue={metrics.previousMonthOverdueRevenue}
  onPress={() => router.push('/(admin)/finance')}
/>
```

### Fase 3: Componentes UI

**1. FinancialWidget.tsx**
- Recebe todas as métricas
- Calcula variações
- Renderiza layout completo
- Gerencia estados (loading, error)

**2. MetricBadge.tsx**
- Props: `value` (número), `isPositive` (boolean)
- Renderiza badge com cor e ícone apropriados
- Formata percentual

**3. StatusBreakdown.tsx**
- Props: array de status com valores e variações
- Renderiza grid responsivo
- Cada item: título, valor, badge de variação

---

## 📱 Wireframe Detalhado

```
┌─────────────────────────────────────────────────────┐
│                                                     │
│  ┌─────────────────────────────────────────────┐  │
│  │  [🟠]  Receita Total do Mês                  │  │
│  │                                               │  │
│  │  R$ 9.238,00          [+43% 🟢]             │  │
│  │                                               │  │
│  │  Melhorou R$ 2.382 em relação                │  │
│  │  ao mês anterior                             │  │
│  │                                               │  │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────┐ │  │
│  │  │  Pagas      │ │ Pendentes   │ │Vencidas │ │  │
│  │  │             │ │             │ │         │ │  │
│  │  │ R$ 5.384,00 │ │ R$ 3.200,00 │ │R$ 654,00│ │  │
│  │  │             │ │             │ │         │ │  │
│  │  │  [+10% 🟢]  │ │  [-12% 🔴]  │ │ [+5% 🟢]│ │  │
│  │  └─────────────┘ └─────────────┘ └─────────┘ │  │
│  │                                               │  │
│  │  Ver detalhes →                               │  │
│  └─────────────────────────────────────────────┘  │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 🗄️ Estrutura de Dados

### Interface TypeScript

```typescript
export interface FinancialWidgetMetrics {
  // Mês atual
  monthlyRevenue: number;
  paidRevenue: number;
  pendingRevenue: number;
  overdueRevenue: number;
  
  // Mês anterior
  previousMonthRevenue: number;
  previousMonthPaidRevenue: number;
  previousMonthPendingRevenue: number;
  previousMonthOverdueRevenue: number;
}

export interface FinancialWidgetCalculated {
  // Valores calculados
  revenueVariation: number; // percentual
  revenueDifference: number; // absoluto
  paidVariation: number;
  pendingVariation: number;
  overdueVariation: number;
  
  // Flags
  hasPreviousMonth: boolean;
  revenueIsPositive: boolean;
  paidIsPositive: boolean;
  pendingIsPositive: boolean;
  overdueIsPositive: boolean;
}
```

### Response da API

```typescript
interface DashboardMetrics {
  // ... campos existentes
  monthlyRevenue: number;
  previousMonthRevenue: number;
  paidRevenue: number;
  pendingRevenue: number;
  overdueRevenue: number;
  previousMonthPaidRevenue: number;
  previousMonthPendingRevenue: number;
  previousMonthOverdueRevenue: number;
}
```

---

## 🎯 Funcionalidades

### Funcionalidades Principais

1. **Exibição de Receita Total**
   - Valor grande e destacado
   - Formatação em R$ (BRL)
   - Atualização em tempo real

2. **Comparação com Mês Anterior**
   - Variação percentual com cor semântica
   - Diferença absoluta em texto
   - Indicador visual (seta)

3. **Breakdown por Status**
   - 3 colunas: Pagas, Pendentes, Vencidas
   - Valor em reais para cada status
   - Variação percentual para cada status
   - Cores semânticas por variação

4. **Navegação**
   - Toque no widget → navega para tela de financeiro
   - Link "Ver detalhes" explícito

### Estados do Widget

**Loading:**
- Skeleton ou spinner
- Placeholder com valores zerados

**Error:**
- Mensagem de erro
- Botão de retry
- Fallback para valores do mês atual (sem comparação)

**Empty (primeiro mês):**
- Mostrar apenas valores atuais
- Mensagem: "Primeiro mês de operação"
- Não mostrar variações

**Success:**
- Exibir todos os dados
- Animações suaves (opcional)

---

## 📈 Métricas de Sucesso

### KPIs do Widget
- **Tempo de compreensão**: Admin entende situação financeira em < 3 segundos
- **Taxa de uso**: % de admins que clicam no widget
- **Precisão**: Dados sempre corretos e atualizados

### Métricas Operacionais
- **Performance**: Widget carrega em < 500ms
- **Acessibilidade**: Funciona com leitores de tela
- **Responsividade**: Funciona bem em todos os tamanhos de tela

---

## 🚀 Roadmap e Evoluções Futuras

### v1.0 (MVP - Atual)
- ✅ Receita total do mês
- ✅ Comparação com mês anterior
- ✅ Breakdown por status (Pagas, Pendentes, Vencidas)
- ✅ Navegação para tela de financeiro

### v2.0 (Futuro)
- 📊 Gráfico de tendência (linha ou barra)
- 📅 Seletor de período (mês, trimestre, ano)
- 🔔 Alertas automáticos (ex: "Receita caiu 20%")
- 📱 Widget expansível (mostrar mais detalhes)

### v3.0 (Futuro)
- 📈 Projeções e previsões
- 🎯 Metas e comparação com objetivos
- 📊 Análise de tendências (últimos 6 meses)
- 🤖 Insights automáticos (IA)

---

## ⚠️ Riscos e Mitigações

### Riscos Técnicos

**Risco 1: Performance com muitos dados**
- **Mitigação**: Cálculos no backend
- **Mitigação**: Cache de métricas (5 minutos)
- **Mitigação**: Índices no banco de dados

**Risco 2: Dados inconsistentes**
- **Mitigação**: Validação de dados
- **Mitigação**: Tratamento de casos edge (divisão por zero, nulls)
- **Mitigação**: Logs de erro

**Risco 3: Primeiro mês sem comparação**
- **Mitigação**: UI adaptativa (esconder comparação)
- **Mitigação**: Mensagem clara para usuário

### Riscos de UX

**Risco 1: Informação demais**
- **Mitigação**: Hierarquia visual clara
- **Mitigação**: Valores mais importantes em destaque
- **Mitigação**: Opção de colapsar breakdown (futuro)

**Risco 2: Confusão com variações negativas**
- **Mitigação**: Cores semânticas claras
- **Mitigação**: Tooltips explicativos (futuro)
- **Mitigação**: Texto descritivo claro

---

## 📝 Checklist de Implementação

### Backend
- [ ] Modificar endpoint `/reports/dashboard`
- [ ] Adicionar cálculo de receita do mês anterior
- [ ] Adicionar cálculo de valores por status (mês atual)
- [ ] Adicionar cálculo de valores por status (mês anterior)
- [ ] Adicionar novos campos ao response
- [ ] Testes unitários para cálculos
- [ ] Testes de integração

### Frontend
- [ ] Criar componente `FinancialWidget.tsx`
- [ ] Criar componente `MetricBadge.tsx`
- [ ] Criar componente `StatusBreakdown.tsx`
- [ ] Atualizar hook `useDashboardMetrics` (tipos)
- [ ] Substituir card atual no dashboard
- [ ] Adicionar estados de loading/error
- [ ] Testes de componentes

### Design
- [ ] Validar cores e tipografia
- [ ] Testar em diferentes tamanhos de tela
- [ ] Validar acessibilidade
- [ ] Animações (opcional)

---

## 🎓 Referências

- [Base Web Design System](https://baseweb.design/)
- Dashboards de referência: Stripe, Notion, Linear, Vercel
- [Material Design - Cards](https://material.io/components/cards)
- [Human Interface Guidelines - Data Display](https://developer.apple.com/design/human-interface-guidelines/components/data-display/)

---

## 📞 Aprovações

**Product Owner**: [Nome]  
**Tech Lead**: [Nome]  
**Designer**: [Nome]  
**Data de Criação**: 2024-12-28  
**Última Atualização**: 2024-12-28

---

**Status do Documento**: ✅ Pronto para implementação

