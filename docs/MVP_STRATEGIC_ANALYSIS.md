# Análise Estratégica do MVP - Gonjiu
## Visão de Product Owner com Foco em Crescimento Rápido

**Data:** 2024  
**Versão:** 1.0  
**Autor:** Análise Estratégica PO  
**Status:** Documento Estratégico de Referência

---

## 📊 Sumário Executivo

### Estado Atual
- **Infraestrutura:** ✅ 80% completa (monorepo, DB, API base, Worker)
- **Mobile App:** ⚠️ 30% completo (estrutura básica, autenticação parcial)
- **Funcionalidades Core:** ⚠️ 40% completo (check-in API, invoices API, jobs básicos)
- **Admin Features:** ❌ 10% completo (apenas estrutura)
- **Guardian Features:** ❌ 0% completo

### Gaps Críticos para MVP
1. **Autenticação Mobile** - Fluxo incompleto, falta integração Supabase Auth
2. **Telas Core do Aluno** - Home, Check-in, Faturas, Progresso (apenas estrutura)
3. **Admin Dashboard** - CRUD completo de alunos, planos, aulas, faturas
4. **Fluxo Guardian** - Seleção de aluno, visualização read-only
5. **Jobs Automáticos** - Geração de class_occurrences semanal

### Tempo Estimado para MVP Completo
- **Otimista:** 4-5 semanas (1 dev full-time)
- **Realista:** 6-8 semanas (1 dev full-time)
- **Com testes:** 8-10 semanas

---

## 🎯 1. Análise de Mercado e Posicionamento Competitivo

### 1.1 Mercado de Gestão para Academias de Artes Marciais

#### Tamanho do Mercado (TAM/SAM/SOM)

**TAM (Total Addressable Market):**
- ~15.000 academias de Jiu-Jitsu no Brasil
- ~8.000 academias de artes marciais (Muay Thai, Judô, Karatê)
- ~5.000 academias de MMA
- **Total:** ~28.000 academias potenciais

**SAM (Serviceable Available Market):**
- Foco inicial: Escolas de Jiu-Jitsu com turmas infantis
- ~8.000 academias de Jiu-Jitsu
- ~60% têm turmas infantis = **~4.800 academias**
- Preço médio: R$ 49-76/mês por escola (modelo competitivo)
- **SAM:** R$ 235k - R$ 365k MRR potencial

**SOM (Serviceable Obtainable Market - 12 meses):**
- Meta conservadora: 0.5% do SAM = **24 escolas** (mix Starter/Growth)
- MRR: R$ 1.3k - R$ 2.3k
- ARR: R$ 15.6k - R$ 27.6k

**Meta Realista (12 meses):**
- 0.9% do SAM = **43 escolas** (35 Starter + 8 Growth)
- MRR: R$ 2.3k
- ARR: R$ 27.6k

**Meta Agressiva (6 meses):**
- 1.25% do SAM = **60 escolas** (50 Starter + 10 Growth)
- MRR: R$ 3.2k
- ARR: R$ 38.4k

### 1.2 Análise de Concorrentes

#### Concorrentes Diretos

**1. BJJ Control**
- **Posicionamento:** Software completo para gestão de academias de Jiu-Jitsu
- **Forças:**
  - Feature-rich (graduações, competições, relatórios)
  - Mercado estabelecido
  - Integração com gateways de pagamento
- **Fraquezas:**
  - UX complexa e sobrecarregada
  - Foco em features, não em experiência
  - Preço elevado para pequenas academias
  - Mobile app limitado
- **Preço:** ~R$ 300-500/mês
- **Diferenciação Gonjiu:** UX superior, mobile-first, foco em simplicidade, **preço 6-10x menor**

**2. JoinMaat**
- **Posicionamento:** Plataforma de gestão para academias
- **Forças:**
  - Interface moderna
  - Boa integração financeira
- **Fraquezas:**
  - Não específico para artes marciais
  - Falta features específicas (graduações, etc)
- **Preço:** ~R$ 200-400/mês
- **Diferenciação Gonjiu:** Especializado em Jiu-Jitsu, melhor UX mobile, **preço 3-5x menor**

**3. Concorrentes Diretos (Preço Similar)**
- **Dojo Brasil:** R$ 45/mês (até 50 alunos)
- **Dojo Gestão Virtual:** R$ 49,90/mês (até 30 alunos)
- **Tatame Master:** R$ 49,90/mês (até 50 alunos)
- **Kanri:** R$ 59/mês (até 30 alunos)
- **MyBelt:** R$ 89,98/mês (até 50 alunos)
- **TatamePRO:** R$ 100/mês (ilimitado)
- **BJJ Gestão:** R$ 99,90/mês (ilimitado)
- **Diferenciação Gonjiu:** UX mobile superior, simplicidade, foco em pais/responsáveis

#### Concorrentes Indiretos

**3. SmartFit App / BioRitmo**
- **Posicionamento:** Apps de academias de fitness
- **Relevância:** Referência de UX mobile excelente
- **Aprendizado:** 
  - Check-in rápido e intuitivo
  - Visualização clara de progresso
  - Notificações bem implementadas

**4. Gympass / ClassPass**
- **Posicionamento:** Marketplace de aulas
- **Relevância:** Referência de experiência mobile premium
- **Aprendizado:**
  - Onboarding suave
  - Visualização de aulas intuitiva
  - Sistema de reservas eficiente

**5. Uber / Airbnb (Referências de UX)**
- **Posicionamento:** Apps de serviços
- **Relevância:** Padrão ouro de UX mobile
- **Aprendizado:**
  - Autenticação simplificada
  - Feedback imediato
  - Design minimalista e eficiente

### 1.3 Posicionamento Estratégico do Gonjiu

#### Proposta de Valor Única (UVP)

> **"O sistema de gestão mais simples e intuitivo para escolas de Jiu-Jitsu, com foco em experiência mobile que seus alunos e pais vão adorar usar."**

#### Diferenciação Competitiva

| Aspecto | BJJ Control | JoinMaat | Concorrentes R$45-60 | **Gonjiu** |
|--------|-------------|----------|---------------------|------------|
| **UX Mobile** | ⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Simplicidade** | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Especialização Jiu-Jitsu** | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Preço** | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Foco em Pais/Responsáveis** | ⭐⭐ | ⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Check-in Mobile** | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

#### Estratégia de Entrada no Mercado

**Fase 1: Early Adopters (Meses 1-3)**
- 5-10 escolas piloto
- Preço promocional: R$ 29/mês (40% desconto - Starter)
- Feedback intensivo
- Iteração rápida
- **Objetivo:** Validar produto e obter casos de sucesso

**Fase 2: Validação (Meses 4-6)**
- 20-30 escolas
- Preço: R$ 49/mês (Starter) / R$ 76/mês (Growth)
- Casos de sucesso documentados
- Referral program
- **Objetivo:** Escalar com preço competitivo

**Fase 3: Crescimento (Meses 7-12)**
- 50-100 escolas
- Preço: R$ 49/mês (Starter) / R$ 76/mês (Growth)
- Marketing direcionado
- Parcerias com federações
- **Objetivo:** Crescimento sustentável

**Fase 4: Consolidação (Ano 2+)**
- 100-200 escolas
- Preço: R$ 59/mês (Starter) / R$ 89/mês (Growth) - Ajuste baseado em mercado
- Planos premium (futuro)
- **Objetivo:** Otimizar receita e LTV

---

## 🎯 2. Análise do Escopo do MVP

### 2.1 Princípios de Escopo (North Star)

> **"Se não impacta presença, progresso ou cobrança, não entra no MVP."**

Este princípio deve ser **rigorosamente aplicado** para garantir foco e velocidade.

### 2.2 Funcionalidades MVP (Must Have)

#### ✅ Core - Aluno
- [x] Login/Autenticação
- [ ] Home com aulas da semana
- [ ] Check-in com validação de assinatura
- [ ] Visualização de faturas (status, Pix)
- [ ] Visualização de progresso (graduação, presenças)

#### ✅ Core - Admin
- [ ] Dashboard com métricas principais
- [ ] CRUD de alunos (criar, editar, vincular guardian)
- [ ] CRUD de planos e preços
- [ ] CRUD de aulas
- [ ] Gerenciar faturas (quitar, visualizar)
- [ ] Gerenciar presenças (visualizar, editar)

#### ✅ Core - Guardian
- [ ] Seleção de aluno (se múltiplos)
- [ ] Visualização read-only (aulas, progresso, faturas)
- [ ] Confirmação de pagamento (informativo)

#### ✅ Core - Sistema
- [x] Geração automática de faturas (job)
- [x] Marcação de inadimplência (job)
- [ ] Geração automática de class_occurrences (job semanal)

### 2.3 Funcionalidades Fora de Escopo (Won't Have)

#### ❌ V1 - Não MVP
- Gateway de pagamento automático (Pix automático)
- Notificações push
- Relatórios avançados
- Gamificação
- App web (apenas mobile)
- Múltiplas empresas por admin
- Sistema de competições
- Chat/mensagens
- Upload de fotos
- Histórico de pagamentos detalhado

#### 🔮 V2 - Pós-MVP
- Gateway de pagamento (Stripe/PagSeguro)
- Notificações push
- Relatórios e analytics
- App web responsivo
- Gamificação básica
- Sistema de competições

### 2.4 Critérios de Sucesso do MVP

#### Métricas de Produto
- **Adoção:** 80% dos alunos fazem check-in via app (vs manual)
- **Retenção:** 70% dos alunos usam app semanalmente
- **Satisfação:** NPS > 50
- **Operacional:** 0 dependência de Excel/WhatsApp para cobrança

#### Métricas de Negócio
- **Escolas ativas:** 5-10 escolas piloto
- **Churn:** < 10% mensal
- **Upsell:** 0% (apenas plano único no MVP)
- **CAC:** < R$ 500 por escola

---

## 📋 3. Casos de Uso Detalhados

### 3.1 Autenticação e Onboarding

#### UC-001: Login do Aluno
**Ator:** Aluno  
**Pré-condições:** Usuário tem conta criada pelo admin  
**Fluxo Principal:**
1. Aluno abre app
2. Insere email
3. Sistema verifica se email existe e tem senha
4. Se tem senha → Tela de senha
5. Se não tem senha → Tela de primeiro acesso
6. Aluno insere senha
7. Sistema autentica
8. Redireciona para home do aluno

**Fluxos Alternativos:**
- Email não existe → Oferece criar conta
- Senha incorreta → Mostra erro, permite tentar novamente
- Esqueceu senha → Link para recuperação

**Critérios de Aceite:**
- Login completo em < 10 segundos
- Feedback visual imediato em erros
- Sessão persiste entre aberturas do app

#### UC-002: Primeiro Acesso (Aluno sem senha)
**Ator:** Aluno  
**Pré-condições:** Admin criou aluno, mas não configurou senha  
**Fluxo Principal:**
1. Aluno insere email no login
2. Sistema detecta que email existe mas não tem senha
3. Redireciona para tela "Primeiro Acesso"
4. Aluno cria senha
5. Sistema valida e salva senha
6. Faz login automático
7. Redireciona para home

**Critérios de Aceite:**
- Senha mínima 6 caracteres
- Feedback visual de força da senha
- Login automático após criar senha

#### UC-003: Login do Guardian
**Ator:** Guardian (Pai/Responsável)  
**Pré-condições:** Admin criou conta e vinculou alunos  
**Fluxo Principal:**
1. Guardian abre app
2. Insere email
3. Sistema verifica se email existe e tem senha
4. Se tem senha → Tela de senha
5. Se não tem senha → Tela de primeiro acesso
6. Guardian insere senha
7. Sistema autentica
8. Se tem 1 aluno → Redireciona para home do aluno
9. Se tem múltiplos alunos → Tela de seleção de aluno

**Critérios de Aceite:**
- Mesmo fluxo do aluno, com seleção de aluno se múltiplos

### 3.2 Check-in e Presença

#### UC-004: Check-in do Aluno
**Ator:** Aluno  
**Pré-condições:** 
- Aluno tem assinatura ativa ou past_due dentro de 7 dias
- Aula existe e está no horário correto
- Aluno não fez check-in nesta aula

**Fluxo Principal:**
1. Aluno abre home
2. Vê lista de aulas da semana
3. Clica em aula específica
4. Vê botão "Fazer Check-in"
5. Clica no botão
6. Sistema valida assinatura
7. Sistema valida se já fez check-in
8. Sistema cria registro de check-in
9. Mostra feedback de sucesso
10. Atualiza lista de aulas

**Fluxos Alternativos:**
- Assinatura vencida > 7 dias → Mostra erro, bloqueia check-in
- Já fez check-in → Mostra "Já registrado" (sem botão)
- Aula ainda não começou → Mostra horário, botão desabilitado

**Critérios de Aceite:**
- Check-in completo em < 2 segundos
- Feedback visual imediato
- Prevenção de check-in duplicado
- Validação de assinatura em tempo real

#### UC-005: Visualização de Presenças (Admin)
**Ator:** Admin  
**Pré-condições:** Aula ocorreu, alunos fizeram check-in  
**Fluxo Principal:**
1. Admin abre dashboard
2. Clica em "Aulas" ou "Presenças"
3. Seleciona aula específica
4. Vê lista de alunos com presença marcada
5. Pode editar presença manualmente (se necessário)

**Critérios de Aceite:**
- Lista carrega em < 1 segundo
- Filtros por data, aula, aluno
- Edição manual disponível

### 3.3 Faturas e Pagamentos

#### UC-006: Visualização de Faturas (Aluno/Guardian)
**Ator:** Aluno ou Guardian  
**Pré-condições:** Faturas foram geradas automaticamente  
**Fluxo Principal:**
1. Usuário abre app
2. Navega para "Faturas"
3. Vê lista de faturas (pendentes primeiro)
4. Clica em fatura específica
5. Vê detalhes: valor, vencimento, status, chave Pix
6. Clica em "Copiar Chave Pix"
7. Sistema copia para clipboard
8. Mostra feedback de sucesso

**Critérios de Aceite:**
- Lista carrega em < 1 segundo
- Faturas ordenadas por vencimento (mais próximas primeiro)
- Status visual claro (verde=paga, amarelo=pendente, vermelho=vencida)
- Copiar Pix funciona em 1 clique

#### UC-007: Confirmação de Pagamento (Guardian)
**Ator:** Guardian  
**Pré-condições:** Guardian fez pagamento via Pix  
**Fluxo Principal:**
1. Guardian abre fatura
2. Vê botão "Confirmar Pagamento"
3. Clica no botão
4. Sistema marca como "aguardando confirmação" (não paga automaticamente)
5. Admin recebe notificação (futuro) ou vê na dashboard
6. Admin confirma e quita fatura

**Critérios de Aceite:**
- Confirmação não quita automaticamente (requer admin)
- Feedback visual claro de status

#### UC-008: Quitar Fatura (Admin)
**Ator:** Admin  
**Pré-condições:** Fatura existe e está pendente ou vencida  
**Fluxo Principal:**
1. Admin abre dashboard
2. Vê lista de faturas pendentes
3. Clica em fatura específica
4. Vê detalhes e confirmação do guardian (se houver)
5. Clica em "Quitar Fatura"
6. Sistema marca como paga
7. Atualiza status da assinatura para "active"
8. Aluno pode fazer check-in novamente

**Critérios de Aceite:**
- Quitação atualiza assinatura automaticamente
- Histórico imutável após quitação
- Feedback visual imediato

### 3.4 Progresso e Graduação

#### UC-009: Visualização de Progresso (Aluno/Guardian)
**Ator:** Aluno ou Guardian  
**Pré-condições:** Aluno tem histórico de presenças e graduações  
**Fluxo Principal:**
1. Usuário abre app
2. Navega para "Progresso"
3. Vê graduação atual (faixa, grau)
4. Vê histórico de graduações (timeline)
5. Vê estatísticas de presença (últimos 30 dias, total)
6. Vê gráfico de frequência (opcional, V2)

**Critérios de Aceite:**
- Carregamento em < 1 segundo
- Visualização clara e motivacional
- Histórico completo e auditável

### 3.5 Gestão Admin

#### UC-010: Criar Aluno e Assinatura (Admin)
**Ator:** Admin  
**Pré-condições:** Planos e preços existem  
**Fluxo Principal:**
1. Admin abre dashboard
2. Clica em "Alunos" → "Novo Aluno"
3. Preenche: nome, email, telefone, data nascimento
4. Seleciona plano e preço
5. Opcionalmente vincula guardian (se criança)
6. Clica em "Criar"
7. Sistema cria perfil, assinatura ativa, primeira fatura
8. Mostra feedback de sucesso
9. Opcionalmente envia email de boas-vindas (futuro)

**Critérios de Aceite:**
- Criação completa em < 5 segundos
- Validação de email único
- Assinatura criada como "active"
- Primeira fatura gerada automaticamente

#### UC-011: Criar Plano e Preço (Admin)
**Ator:** Admin  
**Pré-condições:** Nenhuma  
**Fluxo Principal:**
1. Admin abre dashboard
2. Clica em "Planos" → "Novo Plano"
3. Preenche: nome do produto (ex: "Jiu-Jitsu Mensal")
4. Clica em "Criar Produto"
5. Adiciona preço: valor (R$), periodicidade (mensal)
6. Marca como ativo
7. Clica em "Salvar"
8. Sistema cria produto e preço

**Critérios de Aceite:**
- Criação em < 3 segundos
- Validação de valor mínimo (R$ 1,00)
- Preço pode ser desativado sem deletar

#### UC-012: Criar Aula (Admin)
**Ator:** Admin  
**Pré-condições:** Nenhuma  
**Fluxo Principal:**
1. Admin abre dashboard
2. Clica em "Aulas" → "Nova Aula"
3. Preenche: nome, descrição, dia da semana, horário início/fim
4. Marca como ativa
5. Clica em "Criar"
6. Sistema cria aula
7. Job semanal gera class_occurrences automaticamente

**Critérios de Aceite:**
- Criação em < 3 segundos
- Validação de horários (início < fim)
- Aula pode ser desativada

#### UC-013: Geração Automática de Faturas (Sistema)
**Ator:** Sistema (Job)  
**Pré-condições:** Assinaturas ativas existem  
**Fluxo Principal:**
1. Job roda diariamente (00:00)
2. Busca assinaturas com `current_period_end <= hoje`
3. Para cada assinatura:
   - Cria nova fatura com status "open"
   - Define vencimento (ex: +7 dias)
   - Atualiza `current_period_start` e `current_period_end` (+1 mês)
4. Log de sucesso/erro

**Critérios de Aceite:**
- Job idempotente (pode rodar múltiplas vezes sem duplicar)
- Performance: < 5 segundos para 100 assinaturas
- Logs detalhados de execução

#### UC-014: Marcação de Inadimplência (Sistema)
**Ator:** Sistema (Job)  
**Pré-condições:** Faturas abertas existem  
**Fluxo Principal:**
1. Job roda diariamente (00:00)
2. Busca faturas com `status = 'open'` e `due_date < hoje`
3. Para cada fatura:
   - Atualiza `status = 'overdue'`
   - Atualiza assinatura relacionada para `status = 'past_due'`
4. Log de sucesso/erro

**Critérios de Aceite:**
- Job idempotente
- Performance: < 3 segundos para 100 faturas
- Bloqueia check-in automaticamente (via validação)

---

## 🔧 4. Requisitos Funcionais Detalhados

### 4.1 Autenticação e Autorização

#### RF-001: Sistema de Login
- **Descrição:** Usuários devem poder fazer login com email e senha
- **Prioridade:** P0 (Crítico)
- **Critérios:**
  - Login em 2 etapas (email → senha)
  - Suporte a usuários sem senha (primeiro acesso)
  - Sessão persistente
  - Logout funcional

#### RF-002: Gerenciamento de Sessão
- **Descrição:** Sessão deve persistir entre aberturas do app
- **Prioridade:** P0
- **Critérios:**
  - Refresh token automático
  - Logout em caso de token inválido
  - Sessão expira após 30 dias de inatividade

#### RF-003: Recuperação de Senha
- **Descrição:** Usuários devem poder recuperar senha via email
- **Prioridade:** P1 (Alto)
- **Critérios:**
  - Link de recuperação válido por 24h
  - Redefinição de senha funcional
  - Email de confirmação

### 4.2 Check-in e Presença

#### RF-004: Check-in do Aluno
- **Descrição:** Alunos devem poder fazer check-in em aulas
- **Prioridade:** P0
- **Critérios:**
  - Um check-in por aula por aluno
  - Validação de assinatura em tempo real
  - Feedback visual imediato
  - Prevenção de check-in duplicado

#### RF-005: Validação de Assinatura para Check-in
- **Descrição:** Check-in só permitido se assinatura ativa ou past_due dentro de 7 dias
- **Prioridade:** P0
- **Critérios:**
  - Validação no backend (não apenas frontend)
  - Mensagem de erro clara
  - Bloqueio automático após 7 dias de inadimplência

#### RF-006: Visualização de Presenças (Admin)
- **Descrição:** Admin deve ver lista de presenças por aula
- **Prioridade:** P0
- **Critérios:**
  - Filtros por data, aula, aluno
  - Edição manual de presenças
  - Exportação (futuro)

### 4.3 Faturas e Pagamentos

#### RF-007: Geração Automática de Faturas
- **Descrição:** Sistema deve gerar faturas automaticamente ao fim do ciclo
- **Prioridade:** P0
- **Critérios:**
  - Job diário idempotente
  - Faturas com vencimento +7 dias
  - Atualização automática de período da assinatura

#### RF-008: Visualização de Faturas
- **Descrição:** Alunos e guardians devem ver suas faturas
- **Prioridade:** P0
- **Critérios:**
  - Lista ordenada por vencimento
  - Status visual claro
  - Detalhes completos (valor, vencimento, status)

#### RF-009: Copiar Chave Pix
- **Descrição:** Usuários devem poder copiar chave Pix com 1 clique
- **Prioridade:** P0
- **Critérios:**
  - Funciona em iOS e Android
  - Feedback visual de sucesso
  - Chave correta da empresa

#### RF-010: Confirmação de Pagamento (Guardian)
- **Descrição:** Guardians devem poder confirmar pagamento (informativo)
- **Prioridade:** P1
- **Critérios:**
  - Confirmação não quita automaticamente
  - Admin vê confirmação na dashboard
  - Histórico de confirmações

#### RF-011: Quitar Fatura (Admin)
- **Descrição:** Admin deve poder quitar faturas manualmente
- **Prioridade:** P0
- **Critérios:**
  - Quitação atualiza assinatura para "active"
  - Histórico imutável após quitação
  - Data de pagamento registrada

#### RF-012: Marcação de Inadimplência
- **Descrição:** Sistema deve marcar faturas vencidas automaticamente
- **Prioridade:** P0
- **Critérios:**
  - Job diário idempotente
  - Atualização de status da assinatura
  - Bloqueio automático de check-in

### 4.4 Progresso e Graduação

#### RF-013: Visualização de Progresso
- **Descrição:** Alunos e guardians devem ver progresso (graduação, presenças)
- **Prioridade:** P1
- **Critérios:**
  - Graduação atual destacada
  - Histórico de graduações (timeline)
  - Estatísticas de presença (últimos 30 dias, total)

#### RF-014: Histórico de Presenças
- **Descrição:** Usuários devem ver histórico completo de check-ins
- **Prioridade:** P1
- **Critérios:**
  - Lista ordenada por data (mais recente primeiro)
  - Filtros por período
  - Total de presenças visível

### 4.5 Gestão Admin

#### RF-015: Dashboard Admin
- **Descrição:** Admin deve ver visão geral da escola
- **Prioridade:** P0
- **Critérios:**
  - Métricas principais (alunos, faturas pendentes, presenças hoje)
  - Cards com ações rápidas
  - Lista de faturas pendentes

#### RF-016: CRUD de Alunos
- **Descrição:** Admin deve poder criar, editar e visualizar alunos
- **Prioridade:** P0
- **Critérios:**
  - Criação com assinatura
  - Edição de dados pessoais
  - Vinculação de guardian
  - Visualização de detalhes completos

#### RF-017: CRUD de Planos e Preços
- **Descrição:** Admin deve poder criar e gerenciar planos
- **Prioridade:** P0
- **Critérios:**
  - Criação de produto
  - Criação de preço (valor, periodicidade)
  - Ativação/desativação
  - Não deletar (apenas desativar)

#### RF-018: CRUD de Aulas
- **Descrição:** Admin deve poder criar e gerenciar aulas
- **Prioridade:** P0
- **Critérios:**
  - Criação com dia da semana e horário
  - Edição de dados
  - Ativação/desativação
  - Geração automática de ocorrências (job)

#### RF-019: Geração de Class Occurrences
- **Descrição:** Sistema deve gerar ocorrências de aulas semanalmente
- **Prioridade:** P1
- **Critérios:**
  - Job semanal (domingo 00:00)
  - Gera ocorrências para semana seguinte
  - Não duplica ocorrências existentes

### 4.6 Guardian Features

#### RF-020: Seleção de Aluno (Guardian)
- **Descrição:** Guardian com múltiplos alunos deve poder selecionar qual visualizar
- **Prioridade:** P1
- **Critérios:**
  - Tela de seleção se múltiplos alunos
  - Persistência da seleção
  - Troca fácil entre alunos

#### RF-021: Visualização Read-only (Guardian)
- **Descrição:** Guardian deve ver dados do aluno em modo read-only
- **Prioridade:** P1
- **Critérios:**
  - Mesmas telas do aluno, mas sem ações
  - Confirmação de pagamento disponível
  - Check-in bloqueado

---

## 🛡️ 5. Requisitos Não Funcionais

### 5.1 Performance

#### RNF-001: Tempo de Resposta
- **Check-in:** < 500ms (p95)
- **Listagem de faturas:** < 1s (p95)
- **Dashboard admin:** < 2s (p95)
- **Login:** < 2s (p95)

#### RNF-002: Throughput
- **API:** Suportar 100 req/s por instância
- **Worker:** Processar 1000 faturas em < 30s

#### RNF-003: Escalabilidade
- **Arquitetura:** Preparada para 10x crescimento sem refatoração
- **Database:** Índices otimizados para queries principais
- **Cache:** Cache de sessões e dados frequentes (futuro)

### 5.2 Segurança

#### RNF-004: Autenticação e Autorização
- **Row Level Security (RLS):** Implementado em todas as tabelas
- **Tokens:** JWT com expiração de 1h (refresh 30 dias)
- **Senhas:** Hash bcrypt, mínimo 6 caracteres

#### RNF-005: Proteção de Dados
- **Isolamento:** Dados isolados por `company_id`
- **Guardian:** Acesso apenas a alunos vinculados
- **Aluno:** Acesso apenas aos próprios dados
- **Admin:** Acesso a todos os dados da empresa

#### RNF-006: Auditoria
- **Histórico:** Faturas imutáveis após pagamento
- **Logs:** Operações críticas logadas
- **Rastreabilidade:** Timestamps em todas as tabelas

### 5.3 Confiabilidade

#### RNF-007: Disponibilidade
- **Uptime:** 99% (MVP), 99.9% (produção)
- **Backup:** Diário automático
- **Recuperação:** RTO < 4h, RPO < 24h

#### RNF-008: Idempotência
- **Jobs:** Todos os jobs devem ser idempotentes
- **API:** Operações críticas idempotentes (check-in, quitar fatura)

#### RNF-009: Tolerância a Falhas
- **Retry:** Retry automático em falhas transitórias
- **Circuit Breaker:** Proteção contra cascata de falhas (futuro)
- **Graceful Degradation:** App funciona mesmo com API lenta

### 5.4 Usabilidade

#### RNF-010: Acessibilidade
- **WCAG:** Nível AA mínimo
- **Leitores de tela:** Suporte completo
- **Contraste:** Mínimo 4.5:1 para texto

#### RNF-011: Responsividade
- **Mobile:** iOS 13+, Android 8+
- **Tablets:** Suporte básico
- **Orientação:** Portrait e landscape (onde aplicável)

#### RNF-012: Internacionalização
- **Idioma:** Português (BR) no MVP
- **Moeda:** BRL (R$)
- **Data/Hora:** Formato brasileiro

### 5.5 Manutenibilidade

#### RNF-013: Código
- **TypeScript:** 100% tipado
- **Testes:** Cobertura mínima 60% (pós-MVP)
- **Documentação:** READMEs e comentários em código crítico

#### RNF-014: Monitoramento
- **Logs:** Estruturados (JSON)
- **Métricas:** Tempo de resposta, taxa de erro
- **Alertas:** Erros críticos (futuro)

---

## 🚀 6. Plano de Implementação Detalhado

### 6.1 Fases de Desenvolvimento

#### Fase 1: Fundação (Semanas 1-2)
**Objetivo:** Autenticação completa e estrutura base

**Sprint 1.1: Autenticação Mobile (Semana 1)**
- [ ] Hook `useAuth` completo
- [ ] Tela de login funcional
- [ ] Tela de primeiro acesso
- [ ] Tela de cadastro
- [ ] Proteção de rotas
- [ ] Persistência de sessão
- [ ] Rotas API `/auth/check-email` e `/auth/create-password`

**Sprint 1.2: Estrutura Base (Semana 2)**
- [ ] Componentes UI faltantes (Checkbox, Toast, etc)
- [ ] Context de autenticação global
- [ ] Navegação protegida
- [ ] Tratamento de erros global
- [ ] Loading states

**Entregáveis:**
- ✅ Login funcional end-to-end
- ✅ Sessão persistente
- ✅ Fluxo de primeiro acesso

**Critérios de Aceite:**
- Usuário consegue fazer login
- Sessão persiste entre aberturas
- Primeiro acesso funciona

---

#### Fase 2: Core Features - Aluno (Semanas 3-4)
**Objetivo:** Funcionalidades principais do aluno funcionais

**Sprint 2.1: Home e Check-in (Semana 3)**
- [ ] Tela home do aluno
- [ ] Listagem de aulas da semana
- [ ] Integração com API `/classes`
- [ ] Tela de check-in
- [ ] Validação de assinatura
- [ ] Feedback visual
- [ ] Rotas API `/classes` e `/class-occurrences`

**Sprint 2.2: Faturas e Progresso (Semana 4)**
- [ ] Tela de faturas
- [ ] Listagem e detalhes
- [ ] Copiar chave Pix
- [ ] Tela de progresso
- [ ] Visualização de graduação
- [ ] Histórico de presenças
- [ ] Rotas API `/progress` (se necessário)

**Entregáveis:**
- ✅ Home funcional com aulas
- ✅ Check-in completo
- ✅ Visualização de faturas
- ✅ Visualização de progresso

**Critérios de Aceite:**
- Aluno consegue fazer check-in
- Aluno vê suas faturas
- Aluno vê seu progresso

---

#### Fase 3: Admin Features (Semanas 5-6)
**Objetivo:** Dashboard e CRUDs admin completos

**Sprint 3.1: Dashboard e Alunos (Semana 5)**
- [ ] Dashboard admin
- [ ] Métricas principais
- [ ] Listagem de alunos
- [ ] CRUD de alunos
- [ ] Vinculação de guardian
- [ ] Rotas API `/profiles` (admin)

**Sprint 3.2: Planos, Aulas e Faturas (Semana 6)**
- [ ] CRUD de planos e preços
- [ ] CRUD de aulas
- [ ] Gerenciamento de faturas
- [ ] Quitar faturas
- [ ] Rotas API `/products`, `/prices`, `/classes` (admin)

**Entregáveis:**
- ✅ Dashboard funcional
- ✅ CRUD completo de alunos
- ✅ CRUD completo de planos
- ✅ CRUD completo de aulas
- ✅ Gerenciamento de faturas

**Critérios de Aceite:**
- Admin consegue criar aluno com assinatura
- Admin consegue criar planos e aulas
- Admin consegue quitar faturas

---

#### Fase 4: Guardian e Jobs (Semanas 7-8)
**Objetivo:** Features guardian e automações

**Sprint 4.1: Guardian Features (Semana 7)**
- [ ] Seleção de aluno (se múltiplos)
- [ ] Context de aluno selecionado
- [ ] Adaptação de telas para modo guardian
- [ ] Confirmação de pagamento
- [ ] Bloqueio de ações (check-in, etc)

**Sprint 4.2: Jobs e Polimento (Semana 8)**
- [ ] Job de geração de class_occurrences
- [ ] Testes de jobs existentes
- [ ] Polimento de UX
- [ ] Correção de bugs
- [ ] Documentação

**Entregáveis:**
- ✅ Guardian funcional
- ✅ Jobs automáticos completos
- ✅ MVP funcional end-to-end

**Critérios de Aceite:**
- Guardian consegue ver dados do aluno
- Jobs rodam automaticamente
- MVP pronto para testes com escola real

---

### 6.2 Roadmap Visual

```
Semana 1-2: Fundação
├── Autenticação Mobile ✅
└── Estrutura Base ✅

Semana 3-4: Core Aluno
├── Home e Check-in ✅
└── Faturas e Progresso ✅

Semana 5-6: Admin
├── Dashboard e Alunos ✅
└── Planos, Aulas, Faturas ✅

Semana 7-8: Guardian + Jobs
├── Guardian Features ✅
└── Jobs e Polimento ✅
```

### 6.3 Dependências Críticas

#### Dependências Técnicas
1. **Supabase Auth** → Autenticação mobile
2. **API Routes** → Features mobile
3. **Jobs** → Automações (faturas, ocorrências)
4. **RLS Policies** → Segurança e isolamento

#### Dependências de Negócio
1. **Escola Piloto** → Validação real
2. **Feedback Contínuo** → Iteração rápida
3. **Dados Reais** → Testes realistas

### 6.4 Riscos e Mitigações

#### Risco 1: Complexidade de Autenticação
- **Probabilidade:** Média
- **Impacto:** Alto
- **Mitigação:** 
  - Implementar fluxo simplificado primeiro
  - Testar com usuários reais cedo
  - Documentar casos edge

#### Risco 2: Performance de Jobs
- **Probabilidade:** Baixa
- **Impacto:** Médio
- **Mitigação:**
  - Jobs idempotentes desde o início
  - Testes de carga
  - Monitoramento de performance

#### Risco 3: UX Mobile Complexa
- **Probabilidade:** Média
- **Impacto:** Alto
- **Mitigação:**
  - Seguir Base Web rigorosamente
  - Testes de usabilidade cedo
  - Feedback contínuo

#### Risco 4: Escopo Creep
- **Probabilidade:** Alta
- **Impacto:** Alto
- **Mitigação:**
  - Princípio de escopo rigoroso
  - Revisão semanal de escopo
  - Documentar decisões de "não fazer"

---

## 📈 7. Métricas e KPIs

### 7.1 Métricas de Produto

#### Adoção
- **Check-in via App:** % de check-ins feitos via app vs manual
- **Meta MVP:** 80%
- **Medição:** Check-ins via app / Total de check-ins

#### Engajamento
- **DAU (Daily Active Users):** Usuários únicos por dia
- **Meta MVP:** 60% dos alunos ativos
- **WAU (Weekly Active Users):** Usuários únicos por semana
- **Meta MVP:** 80% dos alunos ativos

#### Retenção
- **D1 Retention:** % de usuários que voltam no dia seguinte
- **Meta MVP:** 50%
- **D7 Retention:** % de usuários que voltam após 7 dias
- **Meta MVP:** 70%

#### Satisfação
- **NPS (Net Promoter Score):** -100 a +100
- **Meta MVP:** > 50
- **CSAT (Customer Satisfaction):** 1-5
- **Meta MVP:** > 4.0

### 7.2 Métricas de Negócio

#### Aquisição
- **CAC (Customer Acquisition Cost):** Custo para adquirir 1 escola
- **Meta MVP:** < R$ 500
- **Trial to Paid:** % de trials que viram pagantes
- **Meta MVP:** 30%

#### Retenção
- **Churn Rate:** % de escolas que cancelam por mês
- **Meta MVP:** < 10%
- **LTV (Lifetime Value):** Valor total de uma escola
- **Meta MVP:** > R$ 3.000

#### Crescimento
- **MRR Growth:** Crescimento mensal de receita
- **Meta MVP:** 20% ao mês (primeiros 6 meses)
- **Escolas Ativas:** Número de escolas pagantes
- **Meta MVP:** 5-10 (MVP), 50-100 (12 meses)

### 7.3 Métricas Técnicas

#### Performance
- **API Response Time (p95):** < 1s
- **Check-in Time:** < 500ms
- **App Load Time:** < 2s

#### Confiabilidade
- **Uptime:** > 99%
- **Error Rate:** < 1%
- **Job Success Rate:** > 99%

#### Qualidade
- **Test Coverage:** > 60% (pós-MVP)
- **Bug Rate:** < 5 bugs críticos por release
- **Code Review:** 100% do código revisado

---

## 🎯 8. Próximos Passos Imediatos

### 8.1 Esta Semana (Prioridade Máxima)

1. **Completar Autenticação Mobile**
   - Implementar hook `useAuth` completo
   - Finalizar tela de login
   - Implementar primeiro acesso
   - Testar fluxo end-to-end

2. **Criar Rotas API Faltantes**
   - `/auth/check-email`
   - `/auth/create-password`
   - `/classes` (listar aulas da semana)
   - `/class-occurrences` (detalhes de aula)

3. **Implementar Tela Home do Aluno**
   - Listagem de aulas da semana
   - Status da assinatura
   - Botão de check-in (placeholder)

### 8.2 Próximas 2 Semanas

1. **Sistema de Check-in Completo**
   - Validação de assinatura
   - Feedback visual
   - Prevenção de duplicação

2. **Telas de Faturas e Progresso**
   - Listagem de faturas
   - Copiar Pix
   - Visualização de progresso

3. **Dashboard Admin Básico**
   - Métricas principais
   - Lista de alunos
   - Lista de faturas pendentes

### 8.3 Próximo Mês

1. **CRUDs Admin Completos**
   - Alunos, planos, aulas
   - Gerenciamento de faturas

2. **Features Guardian**
   - Seleção de aluno
   - Visualização read-only

3. **Jobs Automáticos**
   - Geração de class_occurrences
   - Testes de jobs existentes

---

## 📚 9. Referências e Aprendizados

### 9.1 Produtos de Referência (UX)

1. **Uber App**
   - Autenticação simplificada
   - Feedback imediato
   - Design minimalista

2. **Airbnb App**
   - Onboarding suave
   - Visualização clara de informações
   - Navegação intuitiva

3. **SmartFit App**
   - Check-in rápido
   - Progresso visual
   - Notificações bem implementadas

4. **Base Web (Uber)**
   - Design system de referência
   - Componentes bem documentados
   - Acessibilidade primeiro

### 9.2 Frameworks e Metodologias

1. **Lean Startup**
   - MVP mínimo e focado
   - Validação rápida
   - Iteração baseada em feedback

2. **Jobs to be Done**
   - Foco no trabalho do usuário
   - Não em features
   - Em resultados

3. **Product-Led Growth**
   - Produto como motor de crescimento
   - Experiência superior
   - Viralidade orgânica

---

## ✅ 10. Checklist de Validação do MVP

### 10.1 Funcionalidades Core

- [ ] Aluno consegue fazer login
- [ ] Aluno consegue fazer check-in
- [ ] Aluno vê suas faturas
- [ ] Aluno vê seu progresso
- [ ] Admin consegue criar aluno
- [ ] Admin consegue criar plano
- [ ] Admin consegue criar aula
- [ ] Admin consegue quitar fatura
- [ ] Guardian consegue ver dados do aluno
- [ ] Sistema gera faturas automaticamente
- [ ] Sistema marca inadimplência automaticamente

### 10.2 Qualidade

- [ ] Sem bugs críticos
- [ ] Performance adequada (< 2s carregamento)
- [ ] UX fluida e intuitiva
- [ ] Acessibilidade básica
- [ ] Documentação completa

### 10.3 Negócio

- [ ] Escola piloto operando
- [ ] Feedback positivo (NPS > 50)
- [ ] Métricas de adoção > 70%
- [ ] Churn < 10%

---

**Documento criado em:** 2024  
**Última atualização:** 2024  
**Próxima revisão:** Após validação com escola piloto

---

## 📝 Notas Finais

Este documento serve como **bússola estratégica** para o desenvolvimento do MVP. Deve ser revisado semanalmente e atualizado conforme aprendemos com usuários reais.

**Princípios Fundamentais:**
1. **Foco absoluto:** Se não impacta presença, progresso ou cobrança, não entra
2. **UX primeiro:** Experiência superior é nossa vantagem competitiva
3. **Validação rápida:** Testar com escolas reais o mais cedo possível
4. **Iteração contínua:** Aprender e ajustar rapidamente

**Sucesso do MVP = Escola operando 30 dias sem Excel/WhatsApp para cobrança**

