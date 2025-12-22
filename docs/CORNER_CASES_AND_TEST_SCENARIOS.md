# 🧪 Corner Cases e Cenários de Teste - MVP Gonjiu

**Data:** Janeiro 2025  
**Foco:** Visão do Aluno

---

## 📋 Índice

1. [Home - Alertas e Notificações](#1-home---alertas-e-notificações)
2. [Faturas - Estados e Pagamentos](#2-faturas---estados-e-pagamentos)
3. [Aulas - Check-in e Validações](#3-aulas---check-in-e-validações)
4. [Progresso - Dados Vazios](#4-progresso---dados-vazios)
5. [Perfil - Edição e Validações](#5-perfil---edição-e-validações)
6. [Check-ins - Histórico Vazio](#6-check-ins---histórico-vazio)
7. [Erros de Rede e Timeout](#7-erros-de-rede-e-timeout)
8. [Validações de Negócio](#8-validações-de-negócio)
9. [Estados de Loading](#9-estados-de-loading)
10. [Cenários de Teste Prioritários](#10-cenários-de-teste-prioritários)

---

## 1. Home - Alertas e Notificações

### ✅ **Implementado:**
- [x] Alerta para assinatura vencida (`past_due`)
- [x] Alerta para sem assinatura (estado inválido)
- [x] Próxima aula com check-in
- [x] Estatísticas básicas

### ❌ **Faltando - Corner Cases:**

#### 1.1 Faturas Vencidas (Débitos)
**Cenário:** Aluno tem faturas vencidas que precisam ser pagas

**Comportamento Esperado:**
- [ ] Mostrar alerta na home: "Você possui X faturas vencidas"
- [ ] Link direto para tela de faturas
- [ ] Badge/contador de faturas vencidas
- [ ] Destaque visual (vermelho/laranja)

**Prioridade:** 🔴 **ALTA** - Impacta recebimento da escola

**Implementação Sugerida:**
```typescript
// Em useStudentHome ou home.tsx
const { invoices } = useInvoices();
const overdueInvoices = invoices.filter(
  (inv) => inv.status === 'overdue'
);

if (overdueInvoices.length > 0) {
  mockAlerts.push({
    id: 'overdue-invoices',
    type: 'error',
    message: `Você possui ${overdueInvoices.length} fatura(s) vencida(s). Regularize para continuar treinando.`,
    action: () => router.push('./invoices'),
  });
}
```

---

#### 1.2 Assinatura Cancelada
**Cenário:** Aluno tem assinatura cancelada

**Comportamento Esperado:**
- [ ] Alerta: "Sua assinatura foi cancelada"
- [ ] Botão para entrar em contato
- [ ] Bloquear check-in (já implementado na API)
- [ ] Mostrar data de cancelamento

**Prioridade:** 🔴 **ALTA**

---

#### 1.3 Sem Aulas Agendadas
**Cenário:** Não há aulas na semana atual

**Comportamento Esperado:**
- [x] EmptyState já implementado
- [ ] Sugerir navegar para próxima semana
- [ ] Mostrar quando será a próxima aula

**Prioridade:** 🟡 **MÉDIA**

---

#### 1.4 Próxima Aula Muito Próxima
**Cenário:** Próxima aula é hoje em poucas horas

**Comportamento Esperado:**
- [ ] Destaque visual especial
- [ ] Contador regressivo (opcional)
- [ ] Lembrete de check-in

**Prioridade:** 🟡 **MÉDIA**

---

## 2. Faturas - Estados e Pagamentos

### ✅ **Implementado:**
- [x] Lista de faturas com filtros
- [x] Detalhes da fatura
- [x] Chave PIX
- [x] Status (paga, pendente, vencida)

### ❌ **Faltando - Corner Cases:**

#### 2.1 Fatura Vencida com Destaque
**Cenário:** Fatura está vencida há vários dias

**Comportamento Esperado:**
- [ ] Mostrar dias de atraso: "Vencida há X dias"
- [ ] Destaque visual mais forte (vermelho)
- [ ] Alerta de bloqueio iminente (se aplicável)
- [ ] Link para pagamento urgente

**Prioridade:** 🔴 **ALTA**

**Implementação:**
```typescript
const daysOverdue = Math.floor(
  (new Date().getTime() - new Date(invoice.due_date).getTime()) /
    (1000 * 60 * 60 * 24)
);

if (daysOverdue > 7) {
  // Alerta crítico
}
```

---

#### 2.2 Múltiplas Faturas Vencidas
**Cenário:** Aluno tem 3+ faturas vencidas

**Comportamento Esperado:**
- [ ] Agrupar faturas vencidas
- [ ] Mostrar total devido
- [ ] Opção de pagar todas (futuro)
- [ ] Priorizar faturas mais antigas

**Prioridade:** 🔴 **ALTA**

---

#### 2.3 Fatura Paga Recentemente
**Cenário:** Fatura foi paga há menos de 24h

**Comportamento Esperado:**
- [ ] Badge "Paga recentemente"
- [ ] Mostrar tempo desde o pagamento
- [ ] Comprovante disponível (futuro)

**Prioridade:** 🟢 **BAIXA**

---

#### 2.4 Sem Chave PIX Configurada
**Cenário:** Empresa não tem chave PIX

**Comportamento Esperado:**
- [x] Já implementado - mostra "Chave PIX não configurada"
- [ ] Mensagem mais clara: "Entre em contato com a escola para obter dados de pagamento"
- [ ] Botão para copiar dados bancários (se disponível)

**Prioridade:** 🟡 **MÉDIA**

---

#### 2.5 Fatura com Valor Zero
**Cenário:** Fatura isenta ou com desconto total

**Comportamento Esperado:**
- [ ] Mostrar "Isenta" ou "Grátis"
- [ ] Não mostrar opções de pagamento
- [ ] Status automático como "paga"

**Prioridade:** 🟢 **BAIXA**

---

## 3. Aulas - Check-in e Validações

### ✅ **Implementado:**
- [x] Lista de aulas
- [x] Detalhes da aula
- [x] Check-in funcional
- [x] Validação de horário (30min antes)

### ❌ **Faltando - Corner Cases:**

#### 3.1 Check-in Fora do Horário
**Cenário:** Aluno tenta fazer check-in muito antes ou depois da aula

**Comportamento Esperado:**
- [x] API valida (já implementado)
- [ ] Mensagem clara: "Check-in disponível 30 minutos antes da aula"
- [ ] Mostrar quando o check-in estará disponível
- [ ] Contador regressivo (opcional)

**Prioridade:** 🟡 **MÉDIA**

---

#### 3.2 Aula Cancelada
**Cenário:** Aula foi cancelada pela escola

**Comportamento Esperado:**
- [ ] Badge "Cancelada"
- [ ] Não permitir check-in
- [ ] Mostrar motivo (se disponível)
- [ ] Notificação quando cancelada

**Prioridade:** 🔴 **ALTA**

**Nota:** Precisa campo `cancelled` ou `status` em `class_occurrences`

---

#### 3.3 Aula Cheia (Capacidade Máxima)
**Cenário:** Aula atingiu capacidade máxima

**Comportamento Esperado:**
- [ ] Badge "Lotada"
- [ ] Não permitir check-in
- [ ] Mostrar lista de espera (futuro)
- [ ] Notificar quando houver vaga

**Prioridade:** 🟡 **MÉDIA**

**Nota:** Precisa campo `max_capacity` e contagem de check-ins

---

#### 3.4 Tentativa de Check-in Duplicado
**Cenário:** Aluno já fez check-in mas tenta novamente

**Comportamento Esperado:**
- [x] API retorna erro (já implementado)
- [ ] Mensagem: "Você já fez check-in nesta aula"
- [ ] Mostrar horário do check-in realizado
- [ ] Botão para ver detalhes

**Prioridade:** 🟡 **MÉDIA**

---

#### 3.5 Check-in com Assinatura Vencida
**Cenário:** Aluno tenta fazer check-in mas assinatura está vencida

**Comportamento Esperado:**
- [x] API valida (já implementado)
- [ ] Mensagem clara: "Sua assinatura está vencida. Regularize para continuar treinando."
- [ ] Link direto para faturas
- [ ] Bloquear botão de check-in

**Prioridade:** 🔴 **ALTA**

---

#### 3.6 Aula Passada sem Check-in
**Cenário:** Aula já aconteceu mas aluno não fez check-in

**Comportamento Esperado:**
- [x] Badge "Realizada" (já implementado)
- [ ] Mensagem: "Você não compareceu a esta aula"
- [ ] Não permitir check-in retroativo (regra de negócio)

**Prioridade:** 🟢 **BAIXA**

---

## 4. Progresso - Dados Vazios

### ✅ **Implementado:**
- [x] Graduação atual (ou mensagem se não houver)
- [x] Histórico de graduações
- [x] Estatísticas calculadas

### ❌ **Faltando - Corner Cases:**

#### 4.1 Aluno Sem Graduação
**Cenário:** Aluno novo, ainda não graduado

**Comportamento Esperado:**
- [x] Já implementado - mostra "Ainda não possui graduação"
- [ ] Mensagem motivacional: "Continue treinando para sua primeira graduação!"
- [ ] Mostrar próximos níveis disponíveis (futuro)

**Prioridade:** 🟢 **BAIXA**

---

#### 4.2 Sem Check-ins (Aluno Novo)
**Cenário:** Aluno não tem nenhum check-in ainda

**Comportamento Esperado:**
- [ ] Estatísticas mostram zeros
- [ ] Mensagem: "Comece a treinar para ver suas estatísticas"
- [ ] Gráficos vazios com mensagem
- [ ] Não quebrar cálculos (divisão por zero)

**Prioridade:** 🟡 **MÉDIA**

**Implementação:**
```typescript
// Em useProgress.tsx - já tem proteção, mas pode melhorar
const monthlyStats = useMemo(() => {
  if (!checkIns || checkIns.length === 0) {
    return {
      totalCheckIns: 0,
      totalClasses: 0,
      frequency: 0,
      currentStreak: 0,
      longestStreak: 0,
    };
  }
  // ...
}, [checkIns]);
```

---

#### 4.3 Estatísticas com Poucos Dados
**Cenário:** Aluno tem apenas 1-2 check-ins

**Comportamento Esperado:**
- [ ] Não mostrar porcentagens enganosas
- [ ] Mensagem: "Continue treinando para ver estatísticas mais precisas"
- [ ] Gráficos com escala apropriada

**Prioridade:** 🟢 **BAIXA**

---

## 5. Perfil - Edição e Validações

### ✅ **Implementado:**
- [x] Upload de avatar
- [x] Visualização de dados
- [x] Logout

### ❌ **Faltando - Corner Cases:**

#### 5.1 Edição de Dados Pessoais
**Cenário:** Aluno quer editar nome, telefone, etc.

**Comportamento Esperado:**
- [ ] Formulário editável (nome, telefone, data de nascimento)
- [ ] Validação de campos
- [ ] Salvar alterações
- [ ] Feedback de sucesso/erro

**Prioridade:** 🔴 **ALTA** - Funcionalidade básica esperada

**Implementação Necessária:**
- Criar hook `useUpdateProfile()`
- Formulário em `profile/edit.tsx`
- Validação com Zod
- Integração com API `/profiles/:id` (PATCH)

---

#### 5.2 Upload de Avatar Falha
**Cenário:** Erro ao fazer upload da imagem

**Comportamento Esperado:**
- [x] Já tem tratamento básico
- [ ] Mensagem mais específica (tamanho, formato, rede)
- [ ] Retry automático (opcional)
- [ ] Limite de tamanho claro (5MB)

**Prioridade:** 🟡 **MÉDIA**

---

#### 5.3 Avatar Muito Grande
**Cenário:** Usuário tenta fazer upload de imagem > 5MB

**Comportamento Esperado:**
- [x] API rejeita (já implementado)
- [ ] Validação no cliente antes de enviar
- [ ] Mensagem: "Imagem muito grande. Tamanho máximo: 5MB"
- [ ] Sugerir redimensionar

**Prioridade:** 🟡 **MÉDIA**

---

#### 5.4 Sem Permissão de Câmera/Galeria
**Cenário:** App não tem permissão para acessar fotos

**Comportamento Esperado:**
- [ ] Solicitar permissão
- [ ] Explicar por que precisa
- [ ] Link para configurações
- [ ] Fallback para URL manual (futuro)

**Prioridade:** 🟡 **MÉDIA**

---

## 6. Check-ins - Histórico Vazio

### ✅ **Implementado:**
- [x] Lista de check-ins
- [x] Filtros
- [x] EmptyState

### ❌ **Faltando - Corner Cases:**

#### 6.1 Primeiro Check-in
**Cenário:** Aluno nunca fez check-in

**Comportamento Esperado:**
- [x] EmptyState já implementado
- [ ] Mensagem motivacional
- [ ] Link para ver aulas disponíveis
- [ ] Tutorial rápido (futuro)

**Prioridade:** 🟢 **BAIXA**

---

#### 6.2 Filtro Sem Resultados
**Cenário:** Filtro aplicado não retorna resultados

**Comportamento Esperado:**
- [x] EmptyState já implementado
- [ ] Mensagem específica: "Nenhum check-in encontrado para este período"
- [ ] Botão para limpar filtros

**Prioridade:** 🟢 **BAIXA**

---

## 7. Erros de Rede e Timeout

### ❌ **Faltando - Corner Cases:**

#### 7.1 Sem Conexão com Internet
**Cenário:** Dispositivo offline

**Comportamento Esperado:**
- [ ] Detectar offline
- [ ] Mensagem: "Sem conexão com internet"
- [ ] Botão para tentar novamente
- [ ] Cache de dados recentes (futuro)

**Prioridade:** 🔴 **ALTA**

**Implementação:**
```typescript
// Usar @react-native-community/netinfo
import NetInfo from '@react-native-community/netinfo';

const [isConnected, setIsConnected] = useState(true);

useEffect(() => {
  const unsubscribe = NetInfo.addEventListener(state => {
    setIsConnected(state.isConnected);
  });
  return () => unsubscribe();
}, []);
```

---

#### 7.2 Timeout na Requisição
**Cenário:** API demora muito para responder

**Comportamento Esperado:**
- [ ] Timeout configurado (10-15s)
- [ ] Mensagem: "A requisição está demorando mais que o esperado"
- [ ] Opção de cancelar e tentar novamente
- [ ] Não travar a UI

**Prioridade:** 🟡 **MÉDIA**

---

#### 7.3 Erro 401 (Não Autenticado)
**Cenário:** Token expirado ou inválido

**Comportamento Esperado:**
- [ ] Detectar 401 em todas as requisições
- [ ] Redirecionar para login
- [ ] Mensagem: "Sua sessão expirou. Faça login novamente."
- [ ] Limpar dados locais

**Prioridade:** 🔴 **ALTA**

**Implementação:**
```typescript
// Interceptor global ou em cada hook
if (response.status === 401) {
  await signOut();
  router.replace('/login');
  return;
}
```

---

#### 7.4 Erro 403 (Sem Permissão)
**Cenário:** Aluno tenta acessar recurso sem permissão

**Comportamento Esperado:**
- [ ] Mensagem: "Você não tem permissão para acessar isso"
- [ ] Não travar a aplicação
- [ ] Log do erro para debug

**Prioridade:** 🟡 **MÉDIA**

---

#### 7.5 Erro 500 (Servidor)
**Cenário:** Erro interno do servidor

**Comportamento Esperado:**
- [ ] Mensagem amigável: "Erro no servidor. Tente novamente em alguns instantes."
- [ ] Botão para tentar novamente
- [ ] Não mostrar detalhes técnicos ao usuário
- [ ] Log detalhado no console

**Prioridade:** 🟡 **MÉDIA**

---

## 8. Validações de Negócio

### ❌ **Faltando - Validações:**

#### 8.1 Aluno Sem Assinatura (Estado Inválido)
**Cenário:** Aluno existe mas não tem assinatura

**Comportamento Esperado:**
- [x] Já implementado - mostra erro
- [ ] Bloquear check-in (já feito na API)
- [ ] Bloquear acesso a aulas futuras
- [ ] Forçar contato com admin

**Prioridade:** 🔴 **ALTA**

---

#### 8.2 Assinatura Vencida Além da Tolerância
**Cenário:** Assinatura vencida há mais de 7 dias

**Comportamento Esperado:**
- [x] API bloqueia check-in (já implementado)
- [ ] Alerta crítico na home
- [ ] Bloquear visualização de aulas futuras
- [ ] Forçar pagamento antes de continuar

**Prioridade:** 🔴 **ALTA**

---

#### 8.3 Múltiplas Assinaturas Ativas
**Cenário:** Aluno tem mais de uma assinatura ativa (erro de dados)

**Comportamento Esperado:**
- [ ] Usar a mais recente
- [ ] Log de warning
- [ ] Notificar admin (futuro)

**Prioridade:** 🟢 **BAIXA**

---

## 9. Estados de Loading

### ✅ **Implementado:**
- [x] LoadingBar em todas as telas
- [x] ActivityIndicator
- [x] Estados de erro

### ❌ **Faltando - Melhorias:**

#### 9.1 Loading Skeleton
**Cenário:** Melhorar UX durante carregamento

**Comportamento Esperado:**
- [ ] Skeleton screens em vez de spinner
- [ ] Mostrar estrutura da tela
- [ ] Feedback visual mais rico

**Prioridade:** 🟢 **BAIXA**

---

#### 9.2 Loading Parcial
**Cenário:** Alguns dados carregam, outros não

**Comportamento Esperado:**
- [ ] Mostrar dados disponíveis
- [ ] Indicar o que está carregando
- [ ] Não bloquear toda a tela

**Prioridade:** 🟡 **MÉDIA**

---

## 10. Cenários de Teste Prioritários

### 🔴 **Críticos (Fazer Agora):**

#### TC-001: Aluno com Faturas Vencidas
1. Popular dados: 2+ faturas vencidas
2. Acessar home
3. **Esperado:** Ver alerta de faturas vencidas
4. Clicar no alerta
5. **Esperado:** Ir para tela de faturas
6. **Esperado:** Faturas vencidas destacadas

**Status:** ❌ Não implementado

---

#### TC-002: Check-in Bloqueado por Assinatura Vencida
1. Popular dados: assinatura `past_due` há 10 dias
2. Tentar fazer check-in
3. **Esperado:** API retornar erro
4. **Esperado:** Mensagem clara sobre assinatura
5. **Esperado:** Link para faturas

**Status:** ✅ API implementada, ⚠️ UX pode melhorar

---

#### TC-003: Editar Perfil
1. Acessar perfil
2. Editar nome
3. Salvar
4. **Esperado:** Dados atualizados
5. **Esperado:** Feedback de sucesso

**Status:** ❌ Não implementado

---

#### TC-004: Sem Conexão
1. Desligar internet
2. Tentar acessar qualquer tela
3. **Esperado:** Detectar offline
4. **Esperado:** Mensagem clara
5. **Esperado:** Botão para retry

**Status:** ❌ Não implementado

---

#### TC-005: Token Expirado
1. Aguardar token expirar (ou invalidar manualmente)
2. Tentar fazer qualquer ação
3. **Esperado:** Detectar 401
4. **Esperado:** Redirecionar para login
5. **Esperado:** Limpar dados locais

**Status:** ❌ Não implementado

---

### 🟡 **Importantes (Próxima Sprint):**

#### TC-006: Aula Cancelada
1. Popular dados: aula com status `cancelled`
2. Acessar detalhes da aula
3. **Esperado:** Badge "Cancelada"
4. **Esperado:** Não permitir check-in
5. **Esperado:** Mostrar motivo (se disponível)

**Status:** ❌ Precisa campo no banco

---

#### TC-007: Múltiplas Faturas Vencidas
1. Popular dados: 5 faturas vencidas
2. Acessar faturas
3. **Esperado:** Agrupar vencidas
4. **Esperado:** Mostrar total devido
5. **Esperado:** Priorizar mais antigas

**Status:** ❌ Não implementado

---

#### TC-008: Aluno Sem Check-ins
1. Popular dados: aluno sem check-ins
2. Acessar progresso
3. **Esperado:** Estatísticas zeradas
4. **Esperado:** Mensagem motivacional
5. **Esperado:** Não quebrar cálculos

**Status:** ⚠️ Parcial - precisa melhorar mensagens

---

### 🟢 **Desejáveis (Futuro):**

#### TC-009: Check-in Fora do Horário
#### TC-010: Upload de Avatar Grande
#### TC-011: Sem Permissão de Câmera
#### TC-012: Timeout na Requisição

---

## 📊 Resumo de Prioridades

| Prioridade | Corner Cases | Status | Tempo Estimado |
|------------|--------------|--------|----------------|
| 🔴 **ALTA** | 8 casos | 2 implementados | 8-12 horas |
| 🟡 **MÉDIA** | 10 casos | 3 implementados | 6-8 horas |
| 🟢 **BAIXA** | 6 casos | 2 implementados | 4-6 horas |

**Total:** 24 corner cases identificados  
**Tempo Total Estimado:** 18-26 horas

---

## 🎯 Plano de Ação Recomendado

### **Fase 1: Críticos (Esta Semana)**
1. ✅ Alertas de faturas vencidas na home
2. ✅ Edição de perfil (formulário completo)
3. ✅ Detecção de offline
4. ✅ Tratamento de 401 (token expirado)
5. ✅ Melhorar mensagens de erro de check-in

**Tempo:** 8-10 horas

### **Fase 2: Importantes (Próxima Semana)**
1. ✅ Aula cancelada (precisa campo no banco)
2. ✅ Agrupar faturas vencidas
3. ✅ Mensagens motivacionais (sem check-ins, sem graduação)
4. ✅ Validação de tamanho de imagem no cliente

**Tempo:** 6-8 horas

### **Fase 3: Desejáveis (Futuro)**
1. ✅ Skeleton screens
2. ✅ Contador regressivo para próxima aula
3. ✅ Tutorial de primeiro uso
4. ✅ Cache offline

**Tempo:** 4-6 horas

---

## 📝 Notas de Implementação

### Padrão de Alertas
Todos os alertas devem seguir o padrão:
```typescript
{
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  action?: () => void; // Callback opcional
}
```

### Padrão de Validação
Todas as validações devem:
1. Verificar no cliente (UX rápido)
2. Validar no servidor (segurança)
3. Mostrar mensagem clara
4. Não bloquear a UI desnecessariamente

### Padrão de Erro
Todos os erros devem:
1. Logar no console (desenvolvimento)
2. Mostrar mensagem amigável (usuário)
3. Oferecer ação (retry, contato, etc)
4. Não expor detalhes técnicos

---

**Última atualização:** Janeiro 2025  
**Próxima revisão:** Após implementação dos casos críticos

