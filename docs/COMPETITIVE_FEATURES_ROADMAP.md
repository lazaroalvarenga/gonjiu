# 🗺️ Roadmap de Funcionalidades Competitivas - Gonjiu

**Data:** Janeiro 2025  
**Objetivo:** Definir funcionalidades necessárias para competir e ganhar mercado

---

## 📊 Análise: O que temos vs O que precisamos

### ✅ O que JÁ TEMOS (MVP)

#### Funcionalidades Core
- ✅ Autenticação completa (aluno, guardian, admin)
- ✅ Gestão de alunos (CRUD completo)
- ✅ Gestão de aulas (CRUD + ocorrências automáticas)
- ✅ Sistema de check-in
- ✅ Sistema de graduação
- ✅ Gestão de faturas
- ✅ Gestão de assinaturas
- ✅ Gestão de produtos/preços
- ✅ Upload de imagens (avatar/logo)
- ✅ Visão do Guardian (pais/responsáveis)

#### Automação
- ✅ Geração automática de faturas
- ✅ Marcação automática de vencidas
- ✅ Criação automática de ocorrências de aulas (4 semanas)

#### Mobile
- ✅ App nativo (React Native)
- ✅ Todas as telas principais
- ✅ Experiência mobile-first

---

### ❌ O que FALTA para Competir

#### 1. Onboarding e Migração (CRÍTICO)
**Por quê:** Escolas não vão migrar se for difícil  
**Impacto:** Alto - Bloqueia adoção

**Funcionalidades:**
- [ ] **Wizard de Setup Inicial**
  - Passo 1: Dados da escola (nome, logo, PIX)
  - Passo 2: Criar primeiro produto/preço
  - Passo 3: Criar primeira aula
  - Passo 4: Importar ou criar alunos
  - Progresso visual (1/4, 2/4, etc.)

- [ ] **Importação de Dados**
  - Importar alunos via Excel/CSV
  - Mapear colunas (nome, email, telefone, etc.)
  - Validação e preview antes de importar
  - Relatório de importação (sucessos/erros)

- [ ] **Templates**
  - Template "Academia Pequena" (1-50 alunos)
  - Template "Academia Média" (50-200 alunos)
  - Produtos pré-configurados
  - Aulas pré-configuradas

**Prioridade:** 🔴 **ALTA**  
**Tempo estimado:** 2-3 semanas  
**ROI:** Alto - Reduz barreira de entrada em 80%

---

#### 2. Relatórios e Analytics (CRÍTICO)
**Por quê:** Escolas precisam de dados para decisões  
**Impacto:** Alto - Diferencial competitivo

**Funcionalidades:**
- [ ] **Dashboard Admin Avançado**
  - Taxa de inadimplência (gráfico)
  - Receita recorrente mensal (MRR)
  - Taxa de retenção de alunos
  - Frequência média por aluno
  - Alunos novos vs cancelados (gráfico)
  - Previsão de receita (próximos 3 meses)

- [ ] **Relatórios Financeiros**
  - Relatório de receitas (período)
  - Relatório de inadimplência
  - Relatório de produtos mais vendidos
  - Exportação PDF/Excel

- [ ] **Relatórios de Presença**
  - Frequência por aluno
  - Frequência por aula
  - Horários mais procurados
  - Alunos com baixa frequência (alerta)

- [ ] **Relatórios de Graduação**
  - Tempo médio por faixa
  - Alunos próximos de graduar
  - Histórico de graduações

**Prioridade:** 🔴 **ALTA**  
**Tempo estimado:** 2-3 semanas  
**ROI:** Alto - Diferencial vs concorrentes

---

#### 3. Notificações e Comunicação (CRÍTICO)
**Por quê:** Aumenta engajamento e reduz inadimplência  
**Impacto:** Alto - Melhora retenção

**Funcionalidades:**
- [ ] **Sistema de Notificações**
  - Push notifications (mobile)
  - Email automático
  - SMS (opcional, via integração)

- [ ] **Lembretes Automáticos**
  - Aula chegando (1h antes)
  - Fatura vencendo (3 dias antes)
  - Fatura vencida (1 dia depois)
  - Check-in disponível (quando chegar na academia)

- [ ] **Notificações de Graduação**
  - Aluno próximo de graduar
  - Graduação realizada (para aluno e pais)

- [ ] **Notificações Financeiras**
  - Fatura gerada
  - Fatura paga
  - Assinatura cancelada

**Prioridade:** 🔴 **ALTA**  
**Tempo estimado:** 1-2 semanas  
**ROI:** Alto - Reduz inadimplência em 30-40%

---

#### 4. Integrações (IMPORTANTE)
**Por quê:** Automação completa e conveniência  
**Impacto:** Médio-Alto - Diferencial

**Funcionalidades:**
- [ ] **Gateway de Pagamento**
  - Integração com Stripe/PagSeguro
  - Cobrança automática via cartão
  - PIX automático (geração de QR Code dinâmico)
  - Webhook para confirmação de pagamento

- [ ] **WhatsApp Business API**
  - Envio de mensagens automáticas
  - Notificações via WhatsApp
  - Lembretes personalizados

- [ ] **Email Marketing (Futuro)**
  - Integração com Mailchimp/SendGrid
  - Campanhas automáticas
  - Segmentação de alunos

**Prioridade:** 🟡 **MÉDIA** (pode ser Fase 2)  
**Tempo estimado:** 3-4 semanas  
**ROI:** Médio - Melhora experiência, mas não bloqueia

---

#### 5. Funcionalidades Específicas de Jiu-Jitsu (DIFERENCIAL)
**Por quê:** Diferenciação forte vs concorrentes genéricos  
**Impacto:** Médio - Aumenta retenção e satisfação

**Funcionalidades:**
- [ ] **Gestão de Torneios**
  - Cadastro de torneios
  - Inscrições de alunos
  - Resultados e rankings
  - Histórico de participações

- [ ] **Biblioteca de Técnicas**
  - Vídeos de técnicas por faixa
  - Progressão de aprendizado
  - Histórico de técnicas aprendidas
  - Favoritos

- [ ] **Sistema de Pontos/Gamificação**
  - Pontos por frequência
  - Badges por conquistas
  - Ranking de alunos
  - Desafios mensais

**Prioridade:** 🟡 **MÉDIA** (Fase 2)  
**Tempo estimado:** 6-8 semanas  
**ROI:** Médio - Diferenciação, mas não crítico para MVP

---

#### 6. Melhorias de UX (IMPORTANTE)
**Por quê:** Experiência moderna é critério de escolha  
**Impacto:** Médio - Melhora percepção

**Funcionalidades:**
- [ ] **QR Code PIX Funcional**
  - Geração real de QR Code
  - Integração com leitores
  - Validação de pagamento

- [ ] **Pull-to-Refresh**
  - Todas as telas de lista
  - Feedback visual

- [ ] **Loading States Refinados**
  - Skeleton loaders
  - Animações suaves

- [ ] **Toasts/Notificações**
  - Feedback visual para ações
  - Sucesso/erro claro

**Prioridade:** 🟡 **MÉDIA**  
**Tempo estimado:** 1 semana  
**ROI:** Médio - Melhora experiência, mas não bloqueia

---

## 🎯 Roadmap Prioritizado

### Fase 1: MVP+ (Próximos 2-3 meses)
**Objetivo:** Competir diretamente com BJJ Control e JoinMaat

#### Sprint 1 (2 semanas)
1. ✅ Wizard de Setup Inicial
2. ✅ Importação de Dados (Excel/CSV)
3. ✅ Templates pré-configurados

#### Sprint 2 (2 semanas)
4. ✅ Dashboard Admin Avançado
5. ✅ Relatórios Financeiros
6. ✅ Relatórios de Presença

#### Sprint 3 (1-2 semanas)
7. ✅ Sistema de Notificações (Push + Email)
8. ✅ Lembretes Automáticos
9. ✅ QR Code PIX Funcional

#### Sprint 4 (1 semana)
10. ✅ Melhorias de UX (Pull-to-refresh, Toasts, Skeleton)

**Resultado Esperado:**
- Onboarding em <30 minutos
- Relatórios completos
- Notificações funcionando
- UX polida

---

### Fase 2: Diferenciação (3-6 meses)
**Objetivo:** Se destacar como melhor solução

1. Gestão de Torneios (3 semanas)
2. Biblioteca de Técnicas (4 semanas)
3. Sistema de Pontos (2 semanas)
4. Gateway de Pagamento (3 semanas)
5. WhatsApp Business (2 semanas)

---

### Fase 3: Escala (6-12 meses)
**Objetivo:** Crescer e escalar

1. Multi-unidade (6 semanas)
2. API Pública (4 semanas)
3. Marketplace de Integrações (8 semanas)
4. White-label (4 semanas)

---

## 💰 Modelo de Precificação Sugerido

### Plano Starter (Pequenas Academias)
**Preço:** R$ 99/mês  
**Limite:** Até 50 alunos  
**Funcionalidades:**
- Todas as funcionalidades core
- Relatórios básicos
- Suporte por email

### Plano Growth (Médias Academias)
**Preço:** R$ 199/mês  
**Limite:** Até 200 alunos  
**Funcionalidades:**
- Todas as funcionalidades core
- Relatórios avançados
- Notificações ilimitadas
- Suporte prioritário

### Plano Pro (Grandes Academias)
**Preço:** R$ 399/mês  
**Limite:** Ilimitado  
**Funcionalidades:**
- Todas as funcionalidades
- Multi-unidade
- API access
- Suporte dedicado
- Onboarding assistido

### Plano Enterprise (Customizado)
**Preço:** Sob consulta  
**Funcionalidades:**
- White-label
- Customizações
- Integrações dedicadas
- SLA garantido

---

## 📊 Métricas de Sucesso

### Métricas de Produto
- **Taxa de Ativação:** >70%
- **Tempo de Setup:** <30 minutos
- **Taxa de Retenção (30 dias):** >80%
- **Taxa de Retenção (90 dias):** >70%

### Métricas de Negócio
- **CAC:** <R$ 500
- **LTV:** >R$ 3.000
- **Churn Mensal:** <5%
- **NPS:** >50

---

## 🎯 Conclusão

**Para competir e ganhar mercado, Gonjiu precisa:**

1. **MVP+ (2-3 meses):**
   - Onboarding rápido
   - Relatórios completos
   - Notificações automáticas
   - UX polida

2. **Diferenciação (3-6 meses):**
   - Funcionalidades específicas de Jiu-Jitsu
   - Integrações com pagamentos
   - Gamificação

3. **Escala (6-12 meses):**
   - Multi-unidade
   - API pública
   - Marketplace

**Com essas funcionalidades, Gonjiu será:**
- ✅ Mais fácil de usar que BJJ Control/JoinMaat
- ✅ Mais especializado que ABC Evo/Next Fit
- ✅ Mais acessível que todos
- ✅ Mais moderno que todos

**Resultado:** Liderança no segmento em 12 meses

---

**Última atualização:** Janeiro 2025

