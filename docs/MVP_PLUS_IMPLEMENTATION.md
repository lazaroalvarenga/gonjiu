# 🚀 MVP+ - Relatórios e Notificações

**Data:** Janeiro 2025  
**Objetivo:** Adicionar relatórios/analytics e notificações ao MVP para aumentar valor para gestores

---

## 🎯 Justificativa

### Por que Relatórios e Analytics?
- **Quem decide usar o app é o gestor** - precisa ver valor imediato
- **Dados são essenciais** - escolas precisam de métricas para decisões
- **Diferencial competitivo** - concorrentes têm relatórios básicos
- **Aumenta retenção** - gestores que veem valor não cancelam

### Por que Notificações?
- **Aumenta engajamento** - alunos e gestores ficam mais ativos
- **Reduz inadimplência** - lembretes automáticos de faturas
- **Melhora experiência** - comunicação proativa
- **Diferencial** - concorrentes têm notificações limitadas

---

## 📊 Relatórios e Analytics

### Funcionalidades a Implementar

#### 1. Dashboard Admin Avançado
**Métricas Principais:**
- Taxa de inadimplência (gráfico)
- Receita recorrente mensal (MRR)
- Taxa de retenção de alunos
- Frequência média por aluno
- Alunos novos vs cancelados (gráfico)
- Previsão de receita (próximos 3 meses)

#### 2. Relatórios Financeiros
- Relatório de receitas (período)
- Relatório de inadimplência
- Relatório de produtos mais vendidos
- Exportação PDF/Excel

#### 3. Relatórios de Presença
- Frequência por aluno
- Frequência por aula
- Horários mais procurados
- Alunos com baixa frequência (alerta)

#### 4. Relatórios de Graduação
- Tempo médio por faixa
- Alunos próximos de graduar
- Histórico de graduações

---

## 🔔 Notificações

### Funcionalidades a Implementar

#### 1. Sistema de Notificações
- Push notifications (mobile)
- Email automático
- SMS (opcional, futuro)

#### 2. Lembretes Automáticos
- Aula chegando (1h antes)
- Fatura vencendo (3 dias antes)
- Fatura vencida (1 dia depois)
- Check-in disponível (quando chegar na academia)

#### 3. Notificações de Graduação
- Aluno próximo de graduar
- Graduação realizada (para aluno e pais)

#### 4. Notificações Financeiras
- Fatura gerada
- Fatura paga
- Assinatura cancelada

---

## 🏗️ Arquitetura

### Backend (API)

#### Endpoints de Relatórios
```
GET /reports/dashboard
  - Retorna métricas principais do dashboard

GET /reports/financial
  - Relatórios financeiros (período, tipo)

GET /reports/attendance
  - Relatórios de presença

GET /reports/graduation
  - Relatórios de graduação
```

#### Serviço de Notificações
```
POST /notifications/send
  - Envia notificação (push/email)

GET /notifications/preferences
  - Preferências de notificação do usuário

PATCH /notifications/preferences
  - Atualiza preferências
```

### Worker (Jobs)

#### Job de Notificações
```
send-reminders
  - Envia lembretes automáticos
  - Roda diariamente
  - Verifica eventos do dia seguinte
```

### Mobile

#### Tela de Relatórios
```
/(admin)/reports
  - Dashboard com métricas
  - Gráficos e visualizações
  - Exportação de relatórios
```

#### Sistema de Notificações
```
- Configuração de preferências
- Push notifications
- Badge de notificações
```

---

## 📋 Plano de Implementação

### Fase 1: API de Relatórios (1 semana)

1. **Criar endpoint `/reports/dashboard`**
   - Calcular métricas principais
   - Retornar dados agregados

2. **Criar endpoint `/reports/financial`**
   - Relatórios financeiros
   - Filtros por período

3. **Criar endpoint `/reports/attendance`**
   - Relatórios de presença
   - Frequência por aluno/aula

4. **Criar endpoint `/reports/graduation`**
   - Relatórios de graduação
   - Estatísticas por faixa

### Fase 2: Dashboard Admin (1 semana)

1. **Criar hook `useReports`**
   - Buscar dados de relatórios
   - Cache e refetch

2. **Criar tela `/(admin)/reports`**
   - Dashboard com métricas
   - Gráficos (usar biblioteca de gráficos)
   - Cards de estatísticas

3. **Melhorar dashboard atual**
   - Adicionar mais métricas
   - Gráficos básicos
   - Links para relatórios detalhados

### Fase 3: Sistema de Notificações (1-2 semanas)

1. **Configurar Expo Notifications**
   - Push notifications
   - Permissões
   - Tokens

2. **Criar serviço de email**
   - Integração com SendGrid/Resend
   - Templates de email
   - Envio assíncrono

3. **Criar job de notificações**
   - Verificar eventos do dia
   - Enviar lembretes
   - Agendar notificações

4. **Criar endpoints de notificações**
   - Enviar notificação
   - Preferências do usuário
   - Histórico de notificações

### Fase 4: Integração Mobile (1 semana)

1. **Configurar push notifications**
   - Permissões
   - Tokens
   - Recebimento

2. **Criar tela de preferências**
   - Configurar notificações
   - Ativar/desativar tipos

3. **Integrar notificações nas telas**
   - Badge de notificações
   - Lista de notificações
   - Ações nas notificações

---

## 🛠️ Tecnologias

### Relatórios
- **Gráficos:** `react-native-chart-kit` ou `victory-native`
- **Exportação:** `react-native-html-to-pdf` (PDF)
- **Dados:** Agregações no backend

### Notificações
- **Push:** `expo-notifications`
- **Email:** `@sendgrid/mail` ou `resend`
- **Agendamento:** Worker jobs

---

## 📊 Métricas de Sucesso

### Relatórios
- **Uso:** >60% dos gestores acessam relatórios semanalmente
- **Satisfação:** >80% consideram relatórios úteis
- **Retenção:** Gestores que usam relatórios têm 40% menos churn

### Notificações
- **Engajamento:** >70% dos usuários ativam notificações
- **Eficácia:** Redução de 30-40% na inadimplência
- **Satisfação:** >75% consideram notificações úteis

---

## 🎯 Próximos Passos

1. **Criar endpoints de relatórios na API**
2. **Implementar dashboard admin avançado**
3. **Configurar sistema de notificações**
4. **Integrar push notifications no mobile**
5. **Criar job de lembretes automáticos**

---

**Última atualização:** Janeiro 2025

