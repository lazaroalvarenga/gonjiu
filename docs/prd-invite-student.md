# PRD: Convidar Novo Aluno

**Versão:** 1.0  
**Data:** 2024  
**Autor:** Product Owner - Especializado em Produtos Digitais Fitness  
**Status:** 🟡 Em Análise

---

## 📋 Sumário Executivo

### Contexto
Academias de Jiu-Jitsu operam em um modelo de negócio comunitário, onde a relação pessoal entre instrutores e alunos é fundamental. O processo de convite e cadastro de novos membros precisa ser simples, rápido e preservar essa conexão humana, enquanto oferece autonomia para os alunos se cadastrarem e reduz a carga administrativa dos admins.

### Problema
Atualmente, o cadastro de novos alunos é feito manualmente pelos admins, gerando:
- **Gargalo operacional:** Admin precisa inserir todos os dados manualmente
- **Fricção temporal:** Aluno precisa esperar o admin estar disponível
- **Risco de erro:** Dados podem ser transcritos incorretamente
- **Experiência subótima:** Aluno não tem autonomia no próprio cadastro
- **Falta de rastreabilidade:** Dificuldade em rastrear origem de novos alunos

### Solução Proposta
Implementar um fluxo de convite que permite:
1. Admin gera um link de convite único (pode ser para Lead ou Aluno direto)
2. Compartilha via WhatsApp, SMS, email ou cópia manual
3. Pessoa acessa o link e se cadastra de forma autônoma
4. Admin aprova o cadastro e vincula plano/assinatura (se for Lead, transforma em Aluno)
5. Usuário ganha acesso ao app imediatamente após aprovação

### Casos de Uso Suportados

#### 1. **Convite para Lead** (Pessoa que ainda não é aluno)
- Admin convida alguém que demonstrou interesse (Instagram, indicação, visita à academia)
- Lead se cadastra com informações básicas
- Admin aprova e transforma em aluno (vincula plano)
- **Benefício:** Captura de leads qualificados, rastreabilidade de origem

#### 2. **Convite para Novo Aluno** (Já decidiu treinar)
- Admin convida alguém que já confirmou interesse em começar
- Aluno se cadastra
- Admin aprova e vincula plano imediatamente
- **Benefício:** Onboarding rápido, redução de fricção

#### 3. **Cadastro com Responsável** (Menores de idade)
- Admin convida menor de idade
- Cadastro pode incluir dados do responsável OU responsável pode ser convidado separadamente
- Admin vincula responsável (manual ou automático se já existe)
- **Benefício:** Flexibilidade para diferentes cenários familiares

### Objetivos de Negócio
- ✅ Reduzir tempo de cadastro de 15min para 3min (80% de redução)
- ✅ Aumentar conversão de leads em alunos ativos em 30%
- ✅ Reduzir erros de dados em 90%
- ✅ Melhorar satisfação do admin (redução de carga administrativa)
- ✅ Melhorar primeira impressão do aluno (autonomia e modernidade)
- ✅ **Novo:** Suportar gestão de leads (captura → qualificação → conversão)
- ✅ **Novo:** Facilitar vínculo de responsáveis (manual ou automático)

---

## 🎯 Análise de Mercado e Benchmark

### Competidores e Referências

#### **GymPass / ClassPass**
- ✅ **Ponto forte:** Onboarding mobile-first, fluxo em 3 passos
- ❌ **Gap:** Não contempla aprovação manual (foco em autoatendimento total)
- 💡 **Aprendizado:** Interface minimalista, campos progressivos

#### **MindBody / Glofox**
- ✅ **Ponto forte:** Flexibilidade de cadastro (rápido vs completo)
- ❌ **Gap:** Experiência muito complexa, muitos campos obrigatórios
- 💡 **Aprendizado:** Importância da versão rápida vs completa

#### **Academias de Jiu-Jitsu (Modelo Tradicional)**
- 📝 **Processo atual:** Planilha Excel → Admin insere → Gera login → Envia senha
- ⏱️ **Tempo médio:** 10-20 minutos por aluno
- 🎯 **Oportunidade:** Automatizar mantendo controle de qualidade

### Insights de Comunidades Fitness

#### **Fricções Comuns Identificadas:**
1. **Fricção de Entrada (Onboarding):**
   - Formulários muito longos reduzem conversão em 60% (fonte: Baymard Institute)
   - Usuários abandonam após 5 campos obrigatórios não essenciais
   - Campos de senha forçam complexidade desnecessária

2. **Fricção de Aprovação:**
   - Comunidades de artes marciais valorizam seleção de membros
   - Controle de qualidade é fundamental para cultura da academia
   - Processo de aprovação não pode ser puramente automatizado

3. **Fricção de Vinculação:**
   - Planos personalizados são comuns (ex: criança, adulto, competidor)
   - Necessidade de ajustar valores (bolsas, descontos familiares)
   - Vincular data de início personalizada é crítico

#### **Melhores Práticas Identificadas:**
- **Máximo 3 passos** para primeiro cadastro
- **Cadastro progressivo:** Coletar mínimo necessário, completar depois
- **Feedback claro:** Aluno sempre sabe onde está no processo
- **Multi-canal:** WhatsApp é canal preferido (BR: 98% de penetração)
- **Link de convite único:** Rastreabilidade + segurança

---

## 👥 Personas e Jornadas

### Persona 1: Admin da Academia (Alex)

**Contexto:**
- Gerencia 50-200 alunos
- Usa WhatsApp como principal canal de comunicação
- Precisa de controle sobre quem entra na academia
- Tem pouco tempo para tarefas administrativas

**Frustrações Atuais:**
- Perde tempo digitando dados de novos alunos
- Esquece de cadastrar alunos que já treinam
- Não tem visibilidade de quem foi indicado por quem

**Necessidades:**
- Processo rápido e automático
- Controle de aprovação (garantir qualidade)
- Rastreabilidade de origem dos alunos
- Flexibilidade para ajustar planos

### Persona 2: Novo Aluno (Bruno)

**Contexto:**
- Primeiro contato com a academia via Instagram/indicação
- Quer começar a treinar o mais rápido possível
- Prefere mobile (95% usa smartphone)
- Tem expectativa de experiência moderna

**Frustrações Potenciais:**
- Processo longo e burocrático
- Preencher muitos campos desnecessários
- Não saber quando será aprovado
- Ter que esperar o admin estar disponível

**Necessidades:**
- Cadastro rápido (2-3 minutos)
- Feedback claro sobre status
- Saber o que acontece após cadastro
- Acesso imediato após aprovação

### Persona 3: Responsável (Guardian) - Carla

**Contexto:**
- Cadastra filhos/adolescentes
- Precisa de controle financeiro
- Responsável pelo pagamento
- Acompanha progresso do aluno

**Necessidades Especiais:**
- Opção de cadastrar como responsável desde o início
- Vincular múltiplos alunos ao mesmo perfil
- Receber notificações sobre aprovação
- Acesso a informações financeiras

### Persona 4: Lead (Danilo)

**Contexto:**
- Demonstrou interesse (Instagram, indicação, visitou a academia)
- Ainda não confirmou que vai começar a treinar
- Pode estar avaliando várias academias
- Precisa de processo simples para não desistir

**Frustrações Potenciais:**
- Processo muito burocrático antes mesmo de experimentar
- Pressão para decidir imediatamente
- Não saber o que esperar da academia

**Necessidades:**
- Cadastro ultra-simplificado (apenas contato básico)
- Sem compromisso inicial
- Comunicação clara sobre próximos passos
- Opção de experimentar antes de se tornar aluno

---

## 🗺️ Jornada do Usuário

### Jornada 1A: Admin Convida com Link Individual (Fluxo Feliz)

```
1. ADMIN abre app → Dashboard → "Convidar aluno"
2. ADMIN seleciona: "Link Individual (único)"
3. ADMIN preenche: Nome + Email/Telefone (opcional)
4. ADMIN escolhe método: Copiar link | Enviar WhatsApp | Enviar SMS | Enviar Email
5. ADMIN compartilha com aluno específico
6. ALUNO recebe notificação/link
7. ALUNO clica no link
8. ALUNO escolhe: "Cadastro Rápido" ou "Cadastro Completo"
9. ALUNO preenche formulário (2-3 min)
10. ALUNO visualiza: "Cadastro enviado! Aguardando aprovação do admin"
11. Sistema cria: Conta de autenticação + Perfil com status 'pending'
12. ALUNO pode fazer login, mas vê tela "Aguardando Aprovação"
13. ADMIN recebe notificação: "Novo cadastro pendente: Bruno Silva"
14. ADMIN abre app → Vê lista de pendentes → Revisa dados
15. ADMIN aprova → Seleciona plano → Ajusta valor (opcional) → Define data início
16. Sistema atualiza: Perfil status = 'active' + Cria subscription
17. ALUNO recebe notificação: "Cadastro aprovado! Seja bem-vindo!"
18. ALUNO faz login → Vê home normal (não mais tela de aguardando)
```

### Jornada 1B: Admin Compartilha Link Público (Grupo WhatsApp)

```
1. ADMIN abre app → Dashboard → "Convidar aluno"
2. ADMIN seleciona: "Link Público da Academia"
3. ADMIN vê link público: "gonjiu.com/invite/ABC123" (já existe ou é gerado)
4. ADMIN clica "Copiar Link" ou "Compartilhar"
5. ADMIN compartilha em grupo do WhatsApp da academia: "Novos alunos, cadastrem-se aqui: [link]"
6. MÚLTIPLAS PESSOAS veem o link no grupo
7. PESSOA 1 clica no link → Completa cadastro → Vê "Aguardando aprovação"
8. PESSOA 2 clica no link → Completa cadastro → Vê "Aguardando aprovação"
9. PESSOA 3 clica no link → Completa cadastro → Vê "Aguardando aprovação"
10. Sistema rastreia: 3 cadastros via mesmo link público
11. ADMIN recebe notificações: "3 novos cadastros pendentes"
12. ADMIN aprova cada um individualmente
13. Cada pessoa recebe notificação de aprovação
14. Link continua ativo e pode ser usado por mais pessoas
```

### Jornada 2: Cadastro Rápido vs Completo

**Cadastro Rápido (Recomendado):**
```
Campos obrigatórios:
- Nome completo
- Email
- Telefone
- Data de nascimento
- Termo de aceite

Tempo estimado: 2 minutos
Conversão esperada: 85%
```

**Cadastro Completo:**
```
Campos adicionais:
- CPF
- RG
- Endereço completo
- Contato de emergência
- Informações médicas (alergias, limitações)
- Objetivos de treino
- Experiência prévia em artes marciais

Tempo estimado: 8-10 minutos
Conversão esperada: 50%
Uso: Quando admin precisa de dados completos antes da aprovação
```

### Jornada 3: Admin Aprova Cadastro

```
1. ADMIN recebe notificação push/email
2. ADMIN acessa: "Cadastros Pendentes" (badge com contador)
3. ADMIN visualiza lista: Nome | Data cadastro | Tipo cadastro | Tipo (Lead/Aluno) | Ações
4. ADMIN clica no registro → Vê dados completos
5. ADMIN decide:
   - Aprovar como Aluno → Prossegue para vinculação de plano
   - Aprovar como Lead → Mantém como lead (sem plano por enquanto)
   - Rejeitar → Informa motivo (opcional)
   - Solicitar mais informações → Envia mensagem
6. Se aprovado como Aluno:
   - Seleciona plano/assinatura
   - Ajusta valor (se necessário)
   - Define data de início (hoje ou futura)
   - Define graduação inicial (padrão: branca)
   - Vincula responsável (se menor de idade)
7. Sistema cria:
   - Perfil no sistema (role: student)
   - Assinatura ativa (se aprovado como aluno)
   - Conta de autenticação
   - Envia email de boas-vindas
8. Usuário pode fazer login (aluno completo) OU recebe acesso limitado (lead)
```

### Jornada 4: Admin Convida Lead (Captura de Interessados)

```
1. ADMIN conversa com interessado (Instagram DM, WhatsApp, visita)
2. ADMIN abre app → "Convidar" → Seleciona tipo: "Lead" (diferente de "Aluno")
3. ADMIN preenche: Nome + Email/Telefone
4. ADMIN compartilha link de convite
5. LEAD acessa link → Vê tela: "Quer conhecer nossa academia?"
6. LEAD preenche cadastro ultra-simples:
   - Nome completo
   - Email
   - Telefone
   - Data de nascimento
   - [ ] Tenho interesse em treinar (checkbox)
7. LEAD visualiza: "Obrigado! Entraremos em contato em breve."
8. ADMIN recebe notificação: "Novo lead: Danilo"
9. ADMIN acessa "Leads" → Vê lista de leads qualificados
10. ADMIN pode:
    - Converter lead em aluno (enviar novo convite como "Aluno")
    - Marcar como não interessado
    - Adicionar notas/etiquetas
11. Sistema: Lead fica em estado "qualificando" até ser convertido ou descartado
```

### Jornada 5: Cadastro de Menor com Responsável

**Cenário A: Responsável Já Existe (Vinculação Manual)**

```
1. ADMIN convida menor de idade (ou responsável cadastra menor)
2. No cadastro, campo aparece: "Menor de idade?"
3. Se sim, aparece opção: "Responsável já cadastrado?"
4. Se sim, aparece select: "Selecione o responsável" (lista guardians existentes)
5. Aluno completa cadastro
6. ADMIN aprova cadastro
7. Na aprovação, sistema mostra: "Responsável selecionado: Carla Silva"
8. ADMIN confirma vinculação OU escolhe outro responsável
9. Sistema cria vínculo em profile_guardians automaticamente
10. Responsável recebe notificação: "Seu dependente foi cadastrado"
```

**Cenário B: Responsável Não Existe (Cadastro Simultâneo)**

```
1. ADMIN convida menor de idade
2. No cadastro, campo: "Menor de idade?" → Sim
3. Opção: "Responsável já cadastrado?" → Não
4. Aparece seção: "Dados do Responsável"
5. Campos do responsável:
   - Nome completo *
   - Email *
   - Telefone *
   - CPF (opcional)
6. Aluno + Responsável completam cadastro juntos
7. ADMIN recebe: "Cadastro pendente: João (menor) + Maria (responsável)"
8. ADMIN aprova:
   - Sistema cria 2 perfis: João (student) + Maria (guardian)
   - Sistema cria vínculo automaticamente
   - Define plano para aluno
   - Responsável recebe acesso ao app (role: guardian)
```

**Cenário C: Responsável Convida Menor (Auto-vinculação)**

```
1. RESPONSÁVEL já tem conta (role: guardian)
2. RESPONSÁVEL acessa app → "Convidar dependente"
3. RESPONSÁVEL preenche dados do menor
4. RESPONSÁVEL gera convite e compartilha com menor
5. MENOR acessa link e completa cadastro
6. Sistema detecta: "Este convite foi gerado por um guardian"
7. Sistema auto-vincula menor ao responsável na aprovação
8. ADMIN aprova cadastro (vinculação já feita automaticamente)
```

### Jornada 6: Responsável Convidado Separadamente

```
1. ADMIN aprova cadastro de menor
2. Responsável não foi cadastrado junto
3. No momento da aprovação, sistema detecta: "Menor sem responsável"
4. ADMIN tem opções:
   - Vincular responsável existente (select de guardians)
   - Enviar convite para responsável novo
5. Se escolher "Enviar convite":
   - ADMIN preenche: Nome + Email/Telefone do responsável
   - Sistema gera convite específico para guardian
   - Link inclui referência ao aluno (vincular automaticamente)
6. RESPONSÁVEL recebe link → Completa cadastro como guardian
7. Sistema auto-vincula ao aluno referenciado
8. Responsável pode acessar app e ver dados do menor
```

---

## 🔧 Requisitos Funcionais

### RF1: Geração de Link de Convite

**Prioridade:** P0 (Crítico)  
**Descrição:** Admin ou Guardian deve poder gerar links de convite, com duas modalidades: Link Individual (único) ou Link Público da Academia (compartilhado).

**Tipos de Link:**

#### 1. **Link Individual (Único)**
- Link único por convite (não reutilizável após uso)
- Expira após uso ou após data de expiração (padrão: 7 dias)
- Rastreia origem específica (qual admin/guardian convidou e para quem)
- Ideal para: Convites personalizados, rastreamento individual

#### 2. **Link Público da Academia (Permanente)**
- Link permanente e reutilizável (não expira)
- Pode ser compartilhado em grupos do WhatsApp, redes sociais, site da academia
- Múltiplos alunos podem usar o mesmo link
- Rastreia origem genérica (link público)
- Ideal para: Grupos do WhatsApp, Instagram, site, impresso em material de marketing
- **Configuração:** Uma academia pode ter apenas 1 link público ativo por vez (ou múltiplos, se necessário)

**Detalhamento:**
- Link deve incluir token de segurança (JWT ou UUID)
- Link deve funcionar mesmo se pessoa não tiver app instalado (PWA/Web)
- **Tipo de convite:** Admin deve poder escolher:
  - **"Aluno"**: Pessoa que já confirmou interesse em treinar (após aprovação, vira aluno direto)
  - **"Lead"**: Pessoa que demonstrou interesse mas ainda não decidiu (após aprovação, fica como lead)
  - **"Responsável"**: Convite específico para criar perfil de guardian (role: guardian)
- **Convite por Guardian:** Se guardian gerar convite, sistema deve auto-vincular ao guardian após aprovação

**Validações:**
- Link individual expirado: "Link expirado. Solicite um novo convite ao admin."
- Link individual já utilizado: "Este convite já foi utilizado."
- Link público: Sempre válido (não expira, não expira após uso)
- Tentativa de acesso por não-admin/guardian deve retornar erro 403 (apenas para geração)

**Técnico:**
- Endpoint: `POST /api/invites` (link individual)
- Endpoint: `GET /api/invites/public` (obter link público da academia)
- Endpoint: `POST /api/invites/public/regenerate` (gerar novo link público)
- Response individual: `{ invite_code, invite_url, expires_at, qr_code_url, is_public: false }`
- Response público: `{ invite_code, invite_url, qr_code_url, is_public: true, created_at }`
- Tabela: `invites` (id, company_id, creator_id, code, is_public, invite_type, expires_at, used_at, ...)

### RF2: Compartilhamento Multi-canal

**Prioridade:** P0 (Crítico)  
**Descrição:** Admin deve poder compartilhar convite via múltiplos canais.

**Canais Suportados:**
1. **Copiar Link** (sempre disponível)
   - Botão copia URL completa
   - Feedback visual: "Link copiado!"
   - Opção de copiar apenas código (ex: ABC123) para uso offline

2. **Compartilhar WhatsApp** (opcional, se dados disponíveis)
   - Abre WhatsApp Web/App com mensagem pré-formatada
   - Mensagem: "Olá {nome}! Ficamos felizes em te convidar para a {academia}. Clique no link para se cadastrar: {link}"
   - Funciona apenas se telefone do aluno foi informado

3. **Enviar SMS** (opcional, futuro)
   - Requer integração com gateway SMS (Twilio, Zenvia)
   - Envio assíncrono
   - Status de entrega

4. **Enviar Email** (opcional, se email disponível)
   - Email HTML responsivo
   - Template personalizável
   - Link direto e código alternativo

**Validações:**
- WhatsApp/SMS requer telefone válido (formato brasileiro)
- Email requer formato válido
- Copiar link sempre funciona (fallback universal)

### RF3: Tela de Cadastro do Aluno (Landing Page)

**Prioridade:** P0 (Crítico)  
**Descrição:** Aluno acessa link e vê tela de cadastro amigável e responsiva.

**Elementos da Tela:**
1. **Header:**
   - Logo da academia (se disponível)
   - Nome da academia
   - Subtítulo: "Seja bem-vindo! Complete seu cadastro para começar a treinar."

2. **Modo de Cadastro:**
   - Dois botões grandes: "Cadastro Rápido" (recomendado) | "Cadastro Completo"
   - Indicador visual: "⚡ 2 min" vs "📋 10 min"
   - Texto explicativo: "Cadastro rápido inclui apenas informações essenciais. Você pode completar depois."

3. **Formulário (Versão Rápida):**
   ```
   - Nome completo * (text)
   - Email * (email, validar formato)
   - Telefone * (mask: (XX) XXXXX-XXXX, validar DDD)
   - Data de nascimento * (date picker)
     → Se < 18 anos, aparece opção para informar responsável
   - Senha * (password, mostrar força da senha)
   - Confirmar senha * (password, validar match)
   - [ ] Aceito os termos de uso e política de privacidade * (checkbox)
   - [ ] Desejo receber comunicações da academia (checkbox, opcional)
   
   Se menor de idade (detectado pela data de nascimento):
   - [ ] Menor de idade? (checkbox, auto-marcado se < 18)
   - Responsável já cadastrado? (Sim/Não)
     - Se Sim: Select de guardians existentes
     - Se Não: Nome + Email + Telefone do responsável (mínimo)
   
   - Botão: "Enviar Cadastro"
   ```

4. **Formulário (Versão Completa):**
   - Todos os campos da versão rápida +
   - CPF (mask, validar dígito verificador)
   - RG (text, opcional)
   - Endereço completo (CEP lookup via API)
   - Contato de emergência (nome + telefone)
   - Informações médicas (textarea, opcional):
     - Alergias
     - Limitações físicas
     - Medicamentos em uso
   - Experiência prévia (select):
     - Nenhuma
     - Outras artes marciais
     - Jiu-Jitsu iniciante (< 1 ano)
     - Jiu-Jitsu intermediário (1-3 anos)
     - Jiu-Jitsu avançado (> 3 anos)
   - Objetivos (multiselect):
     - Competir
     - Condicionamento físico
     - Defesa pessoal
     - Socialização
   
5. **Campos de Responsável (se menor de idade):**
   - Campo: "Menor de idade?" (checkbox)
   - Se marcado, aparece seção: "Dados do Responsável"
   - Opção: "Responsável já cadastrado?" (radio: Sim/Não)
   - Se "Sim":
     - Campo: "Selecione o responsável" (select com busca de guardians existentes)
     - Mostra: Nome | Email | Telefone de cada guardian
   - Se "Não":
     - Campos do responsável:
       - Nome completo *
       - Email *
       - Telefone *
       - CPF (opcional)
   - Observação: "O responsável receberá um convite separado para criar sua conta"

5. **Validação em Tempo Real:**
   - Campos obrigatórios marcados com *
   - Erros inline (não apenas ao submeter)
   - Feedback visual de campos válidos/inválidos
   - Desabilitar botão submit até formulário válido

6. **Estados da Tela:**
   - Loading: Durante validação e envio
   - Sucesso: "Cadastro enviado! Aguardando aprovação do admin."
     - Mensagem adicional: "Você pode fazer login agora, mas terá acesso limitado até a aprovação."
     - Botão: "Fazer Login" (redireciona para tela de login)
   - Erro: Mensagem clara (ex: "Email já cadastrado", "Link inválido")

**Técnico:**
- PWA (Progressive Web App) para funcionar sem app instalado
- Responsivo: Mobile-first (320px+)
- Acessibilidade: WCAG 2.1 AA
- Endpoint: `POST /api/invites/:code/register`
- Processo:
  1. Valida dados e link de convite
  2. Cria conta de autenticação (`auth.users`) com email e senha
  3. Cria registro em `pending_registrations`
  4. Cria perfil em `profiles` com `status = 'pending'` e `role = 'student'`
  5. Retorna credenciais para login imediato
- Nota: Perfil é criado imediatamente, mas com status 'pending' (acesso limitado)

### RF4: Sistema de Aprovação de Cadastros

**Prioridade:** P0 (Crítico)  
**Descrição:** Admin deve poder aprovar, rejeitar ou solicitar mais informações.

**Tela de Aprovação:**
1. **Lista de Pendentes:**
   - Card por registro pendente
   - Info: Nome | Email | Telefone | Data cadastro | Tipo (rápido/completo) | Tipo de Convite (Lead/Aluno)
   - Badge: "Novo" (últimas 24h), "Lead" ou "Aluno"
   - Ações rápidas: Aprovar | Rejeitar | Ver detalhes

2. **Detalhes do Cadastro:**
   - Todos os dados preenchidos
   - Histórico de interações (se houver)
   - Se menor de idade: Mostra dados do responsável (se informados)
   - Ações:
     - **Aprovar como Aluno:** Abre modal de vinculação de plano
     - **Aprovar como Lead:** Aprova sem vincular plano (mantém como lead)
     - **Rejeitar:** Modal com motivo (opcional) → Notifica pessoa
     - **Solicitar Info:** Campo de mensagem → Envia notificação

3. **Modal de Aprovação - Aluno (Passo 1: Revisar Dados):**
   - Exibe resumo dos dados
   - Permite edição de campos críticos (nome, email, telefone)
   - Se menor: Mostra responsável selecionado OU permite selecionar/vincular
   - Botão: "Confirmar e Vincular Plano"

4. **Modal de Aprovação - Aluno (Passo 2: Vincular Plano):**
   - Lista de planos disponíveis (products → prices)
   - Para cada plano: Nome | Valor | Descrição
   - Seleção: Radio buttons ou cards selecionáveis
   - Opções adicionais:
     - **Ajustar Valor:** Input numérico (permitir descontos/bolsas)
     - **Data de Início:** Date picker (padrão: hoje, permitir futuro)
     - **Graduação Inicial:** Select (padrão: primeira graduação da lista)
     - **Vincular Responsável:**
       - Se menor E responsável já cadastrado: Select de guardians existentes
       - Se menor E responsável NÃO cadastrado: Opção "Enviar convite para responsável"
       - Se responsável informado no cadastro: Auto-vincular após criar perfil

5. **Modal de Aprovação - Lead:**
   - Exibe resumo dos dados
   - Confirmação: "Aprovar como Lead? (Sem vincular plano por enquanto)"
   - Opção de adicionar notas/etiquetas
   - Botão: "Aprovar como Lead"
   - Após aprovação: Lead fica disponível para conversão futura

5. **Confirmação:**
   - Resumo: Nome | Plano | Valor | Data início | Graduação
   - Botão: "Confirmar Aprovação"
   - Loading: "Criando perfil e ativando acesso..."
   - Sucesso: "Aluno aprovado com sucesso! Login liberado."

**Validações:**
- Aprovar como Aluno: Deve selecionar plano (obrigatório)
- Aprovar como Lead: Não requer plano
- Valor ajustado deve ser >= 0 (permitir bolsa 100%)
- Data de início não pode ser no passado (exceto hoje)
- Menores de idade: Se aprovado como Aluno, deve ter responsável vinculado OU enviar convite para responsável
- Se responsável foi informado no cadastro: Sistema cria perfil de guardian automaticamente e vincula

**Técnico:**
- Endpoint: `POST /api/registrations/:id/approve`
- Body: `{ type: 'student' | 'lead', plan_id?, price_id?, adjusted_amount?, start_date?, graduation_id?, guardian_id?, create_guardian_invite? }`
- Se `type: 'student'`: Cria `auth.users` + `profiles` (role: student) + `subscriptions`
- Se `type: 'lead'`: Cria `auth.users` + `profiles` (role: student, sem subscription, flag `is_lead: true`)
- Se responsável informado no cadastro: Cria `profiles` (role: guardian) + `profile_guardians`
- Envia: Email de boas-vindas + Credenciais de login
- Notifica: Push notification (se app instalado)

### RF5: Rejeição de Cadastro

**Prioridade:** P1 (Importante)  
**Descrição:** Admin deve poder rejeitar cadastros com motivo opcional.

**Fluxo:**
1. Admin clica "Rejeitar" → Modal abre
2. Campo opcional: "Motivo da rejeição" (textarea)
3. Botão: "Confirmar Rejeição"
4. Sistema:
   - Atualiza status do registro para "rejected"
   - Envia notificação para aluno (se email/telefone disponível)
   - Mensagem padrão: "Seu cadastro foi rejeitado. Entre em contato com a academia para mais informações."
   - Se motivo informado, inclui motivo no email

**Validações:**
- Rejeição é permanente (não pode reverter)
- Admin pode adicionar nota interna (não visível para aluno)

### RF6: Solicitação de Mais Informações

**Prioridade:** P1 (Importante)  
**Descrizione:** Admin pode solicitar informações adicionais ao aluno.

**Fluxo:**
1. Admin clica "Solicitar Info" → Modal abre
2. Campo obrigatório: "Mensagem para o aluno" (textarea)
3. Campos sugeridos (checkboxes):
   - [ ] CPF
   - [ ] Endereço completo
   - [ ] Informações médicas
   - [ ] Contato de emergência
4. Botão: "Enviar Solicitação"
5. Sistema:
   - Envia notificação para aluno (email + push se possível)
   - Aluno recebe link para completar cadastro
   - Link redireciona para formulário completo (pré-preenchido com dados já fornecidos)
   - Aluno pode atualizar informações e reenviar

**Técnico:**
- Tabela: `registration_requests` (id, registration_id, requested_fields, message, sent_at, completed_at)
- Endpoint: `POST /api/registrations/:id/request-info`

### RF7: Notificações e Comunicação

**Prioridade:** P0 (Crítico)  
**Descrição:** Sistema deve notificar todas as partes envolvidas nos momentos corretos.

**Notificações para Admin:**
- Push: "Novo cadastro pendente: {nome}" (quando aluno se cadastra)
- Email (opcional): Resumo diário de pendentes (se > 0)
- In-app: Badge no menu "Cadastros Pendentes" (contador)

**Notificações para Aluno:**
- Email: "Cadastro recebido! Aguardando aprovação." (após cadastro)
- Email: "Cadastro aprovado! Seja bem-vindo!" (após aprovação)
  - Inclui: Link para login, Credenciais temporárias
- Email: "Cadastro rejeitado" (se rejeitado)
- Push (se app instalado): Todas as notificações acima

**Canais:**
- Email (sempre)
- Push Notification (se app instalado e permissões concedidas)
- SMS (futuro, opcional)

**Configurações (Admin):**
- Toggle: "Receber notificações de novos cadastros" (padrão: on)
- Toggle: "Receber email diário de resumo" (padrão: off)

### RF8: Rastreabilidade e Analytics

**Prioridade:** P2 (Desejável)  
**Descrição:** Sistema deve rastrear métricas de convites e conversões.

**Métricas para Admin:**
- Total de convites enviados (individuais + público)
- Taxa de conversão (cadastros / cliques no link)
- Tempo médio de aprovação
- Alunos aprovados vs rejeitados
- Origem dos alunos (link individual vs link público)
- Estatísticas do link público:
  - Total de pessoas que acessaram
  - Total de cadastros realizados
  - Taxa de conversão do link público
  - Última utilização

**Dashboard de Convites:**
- Card: "Convites este mês" | "Conversão" | "Pendentes"
- Card específico: "Link Público" | "Acessos" | "Cadastros via Link Público"
- Gráfico: Tendência de convites (últimos 30 dias)
- Gráfico: Comparação link individual vs link público
- Lista: Últimos convites individuais enviados (status: pendente | aprovado | rejeitado | expirado)

**Técnico:**
- Tabela: `invite_analytics` (invite_id, user_ip, clicked_at, registered_at, approved_at, registration_id)
  - Para links públicos: Múltiplos registros por invite_id (um por pessoa que acessou)
  - Para links individuais: Máximo 1 registro por invite_id
- Endpoint: `GET /api/invites/analytics` (estatísticas gerais)
- Endpoint: `GET /api/invites/public/analytics` (estatísticas do link público)

### RF9: Tela de Aguardando Aprovação (Usuário Logado)

**Prioridade:** P0 (Crítico)  
**Descrição:** Usuário que se cadastrou mas ainda não foi aprovado deve ver uma tela dedicada ao fazer login.

**Cenário:**
- Usuário completa cadastro via link de convite
- Sistema cria conta de autenticação (`auth.users`) e perfil (`profiles`) com status "pending"
- Usuário pode fazer login, mas não tem acesso completo ao app
- Ao fazer login, vê tela específica: "Aguardando Aprovação"

**Elementos da Tela:**

1. **Header:**
   - Logo da academia
   - Mensagem: "Seu cadastro está sendo analisado"

2. **Conteúdo Principal:**
   - Ícone/Ilustração: Pessoa aguardando ou relógio
   - Título: "Aguardando Aprovação"
   - Mensagem: "Obrigado por se cadastrar! Seu perfil está sendo analisado pelo administrador da academia."
   - Status: Badge "Pendente" (amarelo/laranja)

3. **Informações Exibidas:**
   - Nome completo (o que foi cadastrado)
   - Email cadastrado
   - Data do cadastro: "Cadastrado em {data}"
   - Tempo de espera: "Aguardando há {X horas/dias}"

4. **Próximos Passos:**
   - Lista: "O que acontece agora?"
     - ✓ "Você receberá um email quando seu cadastro for aprovado"
     - ✓ "Você poderá acessar todas as funcionalidades do app"
     - ✓ "Enquanto isso, você pode explorar informações sobre a academia"
   
5. **Ações Disponíveis:**
   - Botão: "Sair" (logout)
   - Link: "Fale conosco" (abre WhatsApp ou formulário de contato)
   - Informação: "Tempo médio de aprovação: 1-2 horas"

6. **Se Admin Aprovar:**
   - Notificação push: "Cadastro aprovado! Seja bem-vindo!"
   - Ao fazer próximo login: Redireciona para home normal (não vê mais esta tela)

**Validações:**
- Apenas usuários com `profiles.status = 'pending'` veem esta tela
- Após aprovação, `profiles.status = 'active'` e usuário vê app normal
- Se rejeitado, redireciona para tela de "Cadastro Rejeitado" (diferente)

**Técnico:**
- Middleware de autenticação: Verifica `profile.status` após login
- Se `status = 'pending'`: Redireciona para `/(pending)/waiting-approval`
- Endpoint: `GET /api/profile/status` (retorna status do perfil)
- Tabela: `profiles.status` (enum: 'pending', 'active', 'rejected', 'suspended')

### RF10: Gestão de Leads

**Prioridade:** P1 (Importante)  
**Descrição:** Sistema deve permitir gerenciar leads (pessoas aprovadas mas sem plano vinculado).

**Funcionalidades:**

1. **Lista de Leads:**
   - Lista de todos os leads aprovados (sem subscription)
   - Info: Nome | Email | Telefone | Data aprovação | Notas
   - Filtros: Todos | Qualificados | Não interessados
   - Busca: Por nome, email, telefone

2. **Ações sobre Leads:**
   - **Converter em Aluno:** Abre modal para vincular plano (mesmo fluxo de aprovação)
   - **Adicionar Notas:** Campo de texto livre para anotações do admin
   - **Adicionar Etiquetas:** Tags como "Interessado", "Aguardando", "Não interessado"
   - **Reenviar Convite:** Gera novo convite como "Aluno" (não como Lead)
   - **Marcar como Não Interessado:** Remove da lista ativa

3. **Tela de Detalhes do Lead:**
   - Dados completos do cadastro
   - Histórico de interações (notas, etiquetas, conversões)
   - Ações disponíveis (converter, adicionar nota, etc.)

**Validações:**
- Lead pode ser convertido em aluno a qualquer momento
- Conversão cria subscription normalmente
- Histórico é preservado (lead → aluno)

**Técnico:**
- Campo `is_lead BOOLEAN` em `profiles` (padrão: false)
- Tabela: `lead_notes` (id, profile_id, admin_id, note, tags, created_at)
- Endpoint: `GET /api/leads`, `POST /api/leads/:id/convert`, `POST /api/leads/:id/notes`

### RF11: Vínculo de Responsáveis (Guardians)

**Prioridade:** P0 (Crítico)  
**Descrição:** Sistema deve facilitar o vínculo entre responsáveis e alunos.

**Cenários Suportados:**

1. **Vinculação Manual pelo Admin:**
   - Na aprovação de aluno menor, select de guardians existentes
   - Busca por nome, email, telefone
   - Validação: Guardian deve existir e estar na mesma empresa
   - Cria registro em `profile_guardians`

2. **Cadastro Simultâneo de Responsável:**
   - Se menor informou dados do responsável no cadastro
   - Sistema cria 2 perfis na aprovação: Aluno + Guardian
   - Auto-vincula em `profile_guardians`
   - Envia 2 convites: Um para aluno, um para responsável

3. **Convite para Responsável Novo:**
   - Admin pode enviar convite específico para criar guardian
   - Link inclui referência ao aluno (vincula automaticamente)
   - Responsável completa cadastro como guardian
   - Sistema auto-vincula ao aluno referenciado

4. **Auto-vinculação por Guardian:**
   - Se guardian gerar convite para menor
   - Sistema detecta origem (invite.creator_id é guardian)
   - Após aprovação, auto-vincula menor ao guardian

5. **Vinculação Posterior:**
   - Admin pode vincular responsável a aluno existente
   - Endpoint: `POST /api/profile-guardians`
   - Validação: Aluno e Guardian devem existir na mesma empresa

**Tela de Gerenciamento:**
- Lista de alunos sem responsável (menores apenas)
- Ação: "Adicionar Responsável" → Modal com opções:
  - Vincular existente (select)
  - Enviar convite para novo (formulário)

**Validações:**
- Um aluno pode ter múltiplos responsáveis
- Um responsável pode ter múltiplos alunos
- Não pode vincular aluno a si mesmo
- Não pode duplicar vínculo existente

**Técnico:**
- Tabela existente: `profile_guardians` (guardian_id, student_id)
- Endpoint: `POST /api/profile-guardians` (criar vínculo)
- Endpoint: `DELETE /api/profile-guardians/:id` (remover vínculo)
- Endpoint: `POST /api/invites` (com `type: 'guardian'` e `student_id` opcional)
- Campo em `invites`: `student_id UUID` (opcional, para auto-vinculação)

---

## 🛡️ Requisitos Não Funcionais

### RNF1: Segurança

**Prioridade:** P0 (Crítico)

**Especificações:**
- Links de convite devem usar tokens seguros (JWT assinado ou UUID v4)
- Tokens devem expirar após 7 dias (configurável por admin)
- Validação de email: Verificar formato + domínio válido (não apenas regex)
- Validação de CPF: Validar dígito verificador (se fornecido)
- Senhas: Mínimo 8 caracteres, requerer maiúscula, minúscula e número
- Hash de senhas: bcrypt (cost: 10)
- Rate limiting: Máximo 3 tentativas de cadastro por IP/hora
- Proteção CSRF: Token em formulários web
- Sanitização: Todos os inputs devem ser sanitizados (prevenir XSS)

**Tabelas de Segurança:**
- `invites`: Incluir campo `ip_address`, `user_agent` (para auditoria)
- Logs de segurança: Registrar tentativas suspeitas (ex: múltiplos cadastros com mesmo email)

### RNF2: Performance

**Prioridade:** P0 (Crítico)

**Especificações:**
- Landing page de cadastro: Carregar em < 2 segundos (conexão 3G)
- Formulário: Validação em tempo real sem lag perceptível (< 100ms)
- Aprovação: Processo completo (criar perfil + assinatura) em < 3 segundos
- API: Response time < 500ms (p95)
- Notificações: Envio em < 5 segundos após evento

**Otimizações:**
- Lazy loading: Carregar campos adicionais apenas quando necessário
- Cache: Cachear lista de planos (TTL: 5 min)
- CDN: Servir assets estáticos via CDN (imagens, CSS, JS)
- Compressão: Gzip/Brotli para responses

### RNF3: Usabilidade

**Prioridade:** P0 (Crítico)

**Especificações:**
- Mobile-first: Interface otimizada para smartphones (320px+)
- Acessibilidade: WCAG 2.1 AA (contraste, navegação por teclado, screen readers)
- Feedback visual: Loading states, success states, error states
- Mensagens de erro: Claros e acionáveis (ex: "Email já cadastrado. Faça login ou recupere sua senha.")
- Help text: Textos explicativos em campos complexos
- Validação progressiva: Mostrar erros apenas após blur (não durante digitação)

**Testes de Usabilidade:**
- Teste com 5+ usuários (admins e alunos)
- Medir: Taxa de conclusão, tempo de conclusão, erros de usuário
- Iterar baseado em feedback

### RNF4: Escalabilidade

**Prioridade:** P1 (Importante)

**Especificações:**
- Suportar 100+ academias simultaneamente
- Suportar 10.000+ cadastros por mês (por academia)
- Banco de dados: Índices em `invites.code`, `pending_registrations.invite_code`
- Background jobs: Processar notificações assíncronas (queue system)
- Arquitetura: Stateless API (permitir horizontal scaling)

### RNF5: Confiabilidade

**Prioridade:** P0 (Crítico)

**Especificações:**
- Uptime: 99.9% (permitir manutenção programada)
- Retry logic: Notificações devem ter retry automático (3 tentativas)
- Idempotência: Aprovações duplicadas não devem criar perfis duplicados
- Backup: Backup diário de dados críticos
- Monitoramento: Alertas para falhas de aprovação, links quebrados

### RNF6: Manutenibilidade

**Prioridade:** P1 (Importante)

**Especificações:**
- Código: TypeScript, testes unitários (cobertura > 80%)
- Documentação: API docs (OpenAPI/Swagger), README atualizado
- Logs: Estruturados (JSON), níveis (debug, info, warn, error)
- Versionamento: API versionada (v1, v2)
- Feature flags: Permitir desabilitar funcionalidades sem deploy

---

## 🗄️ Modelo de Dados

### Novas Tabelas

#### `invites`
```sql
CREATE TABLE invites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE, -- Admin ou Guardian
  code TEXT UNIQUE NOT NULL, -- UUID v4 ou código curto (ex: ABC123)
  is_public BOOLEAN NOT NULL DEFAULT false, -- true = link público permanente, false = link individual
  invite_type TEXT NOT NULL CHECK (invite_type IN ('student', 'lead', 'guardian')) DEFAULT 'student',
  student_email TEXT, -- Opcional, se admin informou email antecipadamente
  student_phone TEXT, -- Opcional
  student_id UUID REFERENCES profiles(id) ON DELETE SET NULL, -- Para auto-vinculação (guardian → student)
  expires_at TIMESTAMPTZ, -- NULL se is_public = true (não expira)
  used_at TIMESTAMPTZ, -- Quando pessoa utilizou o link (NULL se is_public = true, rastreado via analytics)
  status TEXT NOT NULL CHECK (status IN ('pending', 'used', 'expired', 'active')) DEFAULT 'pending',
  -- Para links públicos: status = 'active' significa ativo e disponível
  -- Para links individuais: status = 'pending' → 'used' após uso único
  ip_address INET, -- Para auditoria
  user_agent TEXT, -- Para auditoria
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Constraint: Links públicos não expiram e não têm used_at
  CHECK (
    (is_public = true AND expires_at IS NULL) OR
    (is_public = false AND expires_at IS NOT NULL)
  )
);

CREATE INDEX idx_invites_code ON invites(code);
CREATE INDEX idx_invites_creator_id ON invites(creator_id);
CREATE INDEX idx_invites_status ON invites(status);
CREATE INDEX idx_invites_invite_type ON invites(invite_type);
CREATE INDEX idx_invites_student_id ON invites(student_id);
CREATE INDEX idx_invites_is_public ON invites(is_public);
CREATE INDEX idx_invites_company_public ON invites(company_id, is_public) WHERE is_public = true;
-- Único link público ativo por empresa (pode ser removido se quiser múltiplos)
CREATE UNIQUE INDEX idx_invites_unique_public_per_company ON invites(company_id) WHERE is_public = true AND status = 'active';
```

#### `pending_registrations`
```sql
CREATE TABLE pending_registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invite_id UUID NOT NULL REFERENCES invites(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  
  -- Dados básicos (obrigatórios)
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  birth_date DATE NOT NULL,
  password_hash TEXT NOT NULL, -- Hash temporário, será migrado para auth.users
  
  -- Dados completos (opcional, se cadastro completo)
  cpf TEXT,
  rg TEXT,
  address_street TEXT,
  address_city TEXT,
  address_state TEXT,
  address_zip TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  medical_info TEXT, -- JSON ou texto livre
  previous_experience TEXT, -- Enum ou texto
  goals TEXT[], -- Array de strings
  
  -- Dados do Responsável (se menor de idade)
  guardian_name TEXT, -- Nome do responsável (se informado)
  guardian_email TEXT, -- Email do responsável (se informado)
  guardian_phone TEXT, -- Telefone do responsável (se informado)
  guardian_cpf TEXT, -- CPF do responsável (opcional)
  guardian_existing_id UUID REFERENCES profiles(id), -- Se responsável já existe no sistema
  
  -- Metadados
  registration_type TEXT NOT NULL CHECK (registration_type IN ('quick', 'full')),
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'requested_info')) DEFAULT 'pending',
  approved_as TEXT CHECK (approved_as IN ('student', 'lead')), -- Se aprovado como aluno ou lead
  requested_info_at TIMESTAMPTZ, -- Quando admin solicitou mais info
  requested_info_message TEXT,
  rejection_reason TEXT, -- Se rejeitado
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES profiles(id),
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Constraint: Links individuais só podem ter um registro, links públicos podem ter múltiplos
  -- Será validado na aplicação: se invite.is_public = false, garantir único
  UNIQUE(email, company_id) -- Email único por empresa (se não aprovado ainda)
);

-- Índice para buscar registros por invite (para analytics e validação)
CREATE INDEX idx_pending_registrations_invite_id ON pending_registrations(invite_id);

CREATE INDEX idx_pending_registrations_status ON pending_registrations(status);
CREATE INDEX idx_pending_registrations_company_id ON pending_registrations(company_id);
CREATE INDEX idx_pending_registrations_invite_id ON pending_registrations(invite_id);
```

#### `registration_requests` (Para RF6)
```sql
CREATE TABLE registration_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  registration_id UUID NOT NULL REFERENCES pending_registrations(id) ON DELETE CASCADE,
  requested_fields TEXT[], -- Array de campos solicitados
  message TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### `invite_analytics` (Para RF8 - Rastreabilidade)
```sql
CREATE TABLE invite_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invite_id UUID NOT NULL REFERENCES invites(id) ON DELETE CASCADE,
  user_ip INET, -- IP de quem acessou o link
  user_agent TEXT, -- User agent do navegador
  clicked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), -- Quando acessou o link
  registered_at TIMESTAMPTZ, -- Quando completou cadastro (opcional)
  registration_id UUID REFERENCES pending_registrations(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ, -- Quando foi aprovado (opcional)
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invite_analytics_invite_id ON invite_analytics(invite_id);
CREATE INDEX idx_invite_analytics_clicked_at ON invite_analytics(clicked_at);
-- Para links públicos: múltiplos registros por invite_id (um por pessoa que acessou)
-- Para links individuais: máximo 1 registro por invite_id (validado na aplicação)
```

### Alterações em Tabelas Existentes

#### `profiles`
```sql
-- Adicionar novos campos:
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS invited_by UUID REFERENCES profiles(id);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS invite_code TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_lead BOOLEAN DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS status TEXT CHECK (status IN ('pending', 'active', 'rejected', 'suspended')) DEFAULT 'pending';

-- Índices:
CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
CREATE INDEX IF NOT EXISTS idx_profiles_invited_by ON profiles(invited_by);
CREATE INDEX IF NOT EXISTS idx_profiles_is_lead ON profiles(is_lead) WHERE is_lead = true;

-- Nota: Campo `role` já existe e suporta 'student', 'guardian', 'admin', 'professor'
-- Status 'pending': Aguardando aprovação (pode fazer login mas vê tela de aguardando)
-- Status 'active': Aprovado e ativo (acesso completo)
-- Status 'rejected': Rejeitado (não pode fazer login)
-- Status 'suspended': Suspenso (não pode fazer login)
```

#### `profile_guardians` (já existe, sem alterações)
- Tabela existente já suporta múltiplos responsáveis por aluno
- Tabela existente já suporta múltiplos alunos por responsável

#### Nova Tabela: `lead_notes` (Para RF9)
```sql
CREATE TABLE lead_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  tags TEXT[], -- Array de etiquetas (ex: ['interessado', 'aguardando'])
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_lead_notes_profile_id ON lead_notes(profile_id);
CREATE INDEX idx_lead_notes_admin_id ON lead_notes(admin_id);
```

---

## 🔄 Fluxos Técnicos Detalhados

### Fluxo 1A: Geração de Link Individual

```mermaid
sequenceDiagram
    participant A as Admin
    participant UI as Mobile App
    participant API as Backend API
    participant DB as Database

    A->>UI: Clica "Convidar Aluno"
    UI->>UI: Seleciona "Link Individual"
    UI->>UI: Mostra modal: Nome + Email/Tel (opcional) + Tipo (Aluno/Lead/Guardian)
    A->>UI: Preenche dados e escolhe método
    A->>UI: Confirma
    UI->>API: POST /api/invites {is_public: false, invite_type, student_email?, student_phone?}
    API->>DB: Cria registro em invites (gera code UUID, is_public = false, expires_at = NOW() + 7d)
    DB-->>API: Retorna invite (id, code, expires_at)
    API->>API: Gera URL completa: https://app.gonjiu.com/invite/{code}
    API-->>UI: Retorna {invite_code, invite_url, expires_at, qr_code, is_public: false}
    UI->>UI: Mostra opções: Copiar link | WhatsApp | SMS | Email
    A->>UI: Escolhe método e compartilha
```

### Fluxo 1B: Obter/Gerar Link Público

```mermaid
sequenceDiagram
    participant A as Admin
    participant UI as Mobile App
    participant API as Backend API
    participant DB as Database

    A->>UI: Clica "Convidar Aluno"
    UI->>UI: Seleciona "Link Público da Academia"
    UI->>API: GET /api/invites/public
    API->>DB: Busca invite público ativo (is_public = true, status = 'active')
    alt Link público existe
        DB-->>API: Retorna invite existente
        API-->>UI: Retorna {invite_code, invite_url, qr_code, is_public: true, stats}
    else Link público não existe
        API->>DB: Cria novo invite (is_public = true, expires_at = NULL)
        DB-->>API: Retorna novo invite
        API-->>UI: Retorna {invite_code, invite_url, qr_code, is_public: true}
    end
    UI->>UI: Mostra link + QR code + estatísticas
    A->>UI: Copia link ou compartilha
```

### Fluxo 2: Cadastro do Aluno

```mermaid
sequenceDiagram
    participant S as Aluno
    participant WEB as Landing Page (PWA)
    participant API as Backend API
    participant DB as Database
    participant AUTH as Auth Service
    participant EMAIL as Email Service

    S->>WEB: Acessa link do convite
    WEB->>API: GET /api/invites/:code (valida token)
    API->>DB: Busca invite por code
    DB-->>API: Retorna invite (valida expires_at se individual, ou sempre válido se público)
    API-->>WEB: Retorna {valid: true, company_name, is_public, invite_type}
    WEB->>WEB: Renderiza tela de cadastro
    S->>WEB: Escolhe "Cadastro Rápido" ou "Completo"
    S->>WEB: Preenche formulário
    WEB->>WEB: Valida campos em tempo real
    S->>WEB: Submete formulário
    WEB->>API: POST /api/invites/:code/register {form_data}
    API->>API: Valida dados (email único, CPF válido, etc.)
    API->>DB: Busca invite (verifica status, expiração se individual)
    API->>AUTH: Cria usuário em auth.users (email, password_hash)
    AUTH-->>API: Retorna user_id
    API->>DB: Cria pending_registration
    API->>DB: Cria profile (id = user_id, role = 'student', status = 'pending')
    API->>DB: Cria registro em invite_analytics (rastreamento)
    API->>DB: Se invite individual: Atualiza invite (status = 'used', used_at = NOW())
    API->>DB: Se invite público: Não atualiza invite (mantém ativo)
    API->>EMAIL: Envia email "Cadastro recebido"
    API->>API: Trigger notificação push para admin (se disponível)
    API-->>WEB: Retorna {success: true, message: "Aguardando aprovação", can_login: true, credentials}
    WEB->>WEB: Mostra tela de sucesso com opção "Fazer Login"
```

### Fluxo 3: Aprovação pelo Admin

```mermaid
sequenceDiagram
    participant A as Admin
    participant UI as Mobile App
    participant API as Backend API
    participant DB as Database
    participant AUTH as Supabase Auth
    participant EMAIL as Email Service

    A->>UI: Recebe notificação "Novo cadastro pendente"
    A->>UI: Acessa "Cadastros Pendentes"
    UI->>API: GET /api/registrations/pending
    API->>DB: Busca pending_registrations (status = 'pending')
    DB-->>API: Retorna lista
    API-->>UI: Retorna lista de pendentes
    A->>UI: Clica em um aluno
    UI->>API: GET /api/registrations/:id
    API-->>UI: Retorna dados completos
    A->>UI: Clica "Aprovar"
    UI->>UI: Mostra modal: Seleciona plano, ajusta valor, data início
    A->>UI: Confirma aprovação
    UI->>API: POST /api/registrations/:id/approve {type: 'student'|'lead', plan_id?, price_id?, adjusted_amount?, start_date?, graduation_id?, guardian_id?}
    API->>DB: Busca pending_registration e profile relacionado
    API->>DB: Se type = 'student': Cria subscription (status = 'active', current_period_start, current_period_end)
    API->>DB: Se type = 'lead': Não cria subscription, marca is_lead = true
    API->>DB: Cria profile_graduation_history (se graduation_id informado)
    API->>DB: Vincula guardian em profile_guardians (se guardian_id informado ou se dados do guardian foram fornecidos)
    API->>DB: Atualiza profile (status = 'active', is_lead conforme type)
    API->>DB: Atualiza pending_registration (status = 'approved', approved_at, approved_by, approved_as)
    API->>DB: Atualiza invite_analytics (approved_at)
    API->>EMAIL: Envia email "Cadastro aprovado" (diferente se lead ou aluno)
    API->>API: Trigger notificação push para aluno
    API-->>UI: Retorna {success: true, student_id, type}
    UI->>UI: Mostra "Aluno aprovado com sucesso!" (ou "Lead aprovado")
```

### Fluxo 4: Login de Usuário com Status Pending

```mermaid
sequenceDiagram
    participant U as Usuário
    participant UI as Mobile App
    participant API as Backend API
    participant AUTH as Auth Service
    participant DB as Database

    U->>UI: Faz login (email + senha)
    UI->>AUTH: Autentica usuário
    AUTH-->>UI: Retorna token JWT + user_id
    UI->>API: GET /api/profile/me (com token)
    API->>DB: Busca profile por user_id
    DB-->>API: Retorna profile (status = 'pending')
    alt status = 'pending'
        API-->>UI: Retorna {role: 'student', status: 'pending', ...}
        UI->>UI: Redireciona para /(pending)/waiting-approval
        UI->>UI: Renderiza tela "Aguardando Aprovação"
    else status = 'active'
        API-->>UI: Retorna {role: 'student', status: 'active', ...}
        UI->>UI: Redireciona para /(student)/home
        UI->>UI: Renderiza app normal
    else status = 'rejected' ou 'suspended'
        API-->>UI: Retorna erro 403
        UI->>UI: Mostra mensagem de erro apropriada
    end
```

---

## 🎨 Wireframes e Mockups (Conceituais)

### Tela 1: Admin - Convidar Aluno

```
┌─────────────────────────────────────┐
│  ← Convidar Aluno                   │
├─────────────────────────────────────┤
│                                     │
│  Tipo de convite:                   │
│  ○ Link Individual (único)          │
│  ● Link Público da Academia         │
│                                     │
│  [Se Individual selecionado:]       │
│  Nome do aluno (opcional)           │
│  ┌───────────────────────────────┐  │
│  │ Bruno Silva                   │  │
│  └───────────────────────────────┘  │
│                                     │
│  Email (opcional)                   │
│  ┌───────────────────────────────┐  │
│  │ bruno@email.com               │  │
│  └───────────────────────────────┘  │
│                                     │
│  Telefone (opcional)                │
│  ┌───────────────────────────────┐  │
│  │ (11) 98765-4321               │  │
│  └───────────────────────────────┘  │
│                                     │
│  [Se Público selecionado:]          │
│  ℹ️ Link público pode ser           │
│  compartilhado em grupos e redes    │
│  sociais. Não expira.               │
│                                     │
│  Como deseja enviar o convite?      │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ 📋 Copiar link                │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ 📱 Compartilhar (WhatsApp/etc)│  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ 📧 Enviar Email               │  │
│  └───────────────────────────────┘  │
│                                     │
│         [Gerar / Obter Link]        │
└─────────────────────────────────────┘

[Após gerar Link Público:]
┌─────────────────────────────────────┐
│  ✅ Link Público Gerado!            │
├─────────────────────────────────────┤
│                                     │
│  Link:                              │
│  ┌───────────────────────────────┐  │
│  │ gonjiu.com/invite/ABC123      │  │
│  │                    [Copiar]   │  │
│  └───────────────────────────────┘  │
│                                     │
│  QR Code:                           │
│  [████████████]                     │
│  [   QR Code   ]                    │
│  [████████████]                     │
│                                     │
│  📊 Estatísticas:                   │
│  • Usado por 15 pessoas             │
│  • Último uso: há 2 horas           │
│                                     │
│  [Regenerar Link] [Compartilhar]    │
└─────────────────────────────────────┘
```

### Tela 2: Aluno - Aguardando Aprovação (Usuário Logado)

```
┌─────────────────────────────────────┐
│        [Logo da Academia]           │
├─────────────────────────────────────┤
│                                     │
│         [Ilustração: Relógio]       │
│                                     │
│      Aguardando Aprovação           │
│                                     │
│  Obrigado por se cadastrar!         │
│  Seu perfil está sendo analisado    │
│  pelo administrador da academia.    │
│                                     │
│  Status: [Pendente] 🟡              │
│                                     │
│  ──────────────────────────────     │
│                                     │
│  Seus dados:                        │
│  • Nome: Bruno Silva                │
│  • Email: bruno@email.com           │
│  • Cadastrado em: 15/01/2024        │
│  • Aguardando há: 2 horas           │
│                                     │
│  ──────────────────────────────     │
│                                     │
│  O que acontece agora?              │
│  ✓ Você receberá um email quando    │
│    seu cadastro for aprovado        │
│  ✓ Você poderá acessar todas as     │
│    funcionalidades do app           │
│  ✓ Enquanto isso, você pode         │
│    explorar informações sobre a     │
│    academia                         │
│                                     │
│  ⏱️ Tempo médio de aprovação:       │
│     1-2 horas                       │
│                                     │
│  ┌───────────────────────────────┐  │
│  │    Fale conosco (WhatsApp)    │  │
│  └───────────────────────────────┘  │
│                                     │
│              [Sair]                 │
└─────────────────────────────────────┘
```

### Tela 3: Aluno - Landing Page de Cadastro

```
┌─────────────────────────────────────┐
│                                     │
│        [Logo da Academia]           │
│                                     │
│     Seja bem-vindo à Academia!      │
│   Complete seu cadastro para        │
│      começar a treinar hoje.        │
│                                     │
│  Escolha como deseja se cadastrar:  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ ⚡ Cadastro Rápido            │  │
│  │    ~2 minutos                 │  │
│  │    Informações essenciais     │  │
│  │    [Recomendado]              │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ 📋 Cadastro Completo          │  │
│  │    ~10 minutos                │  │
│  │    Todas as informações       │  │
│  └───────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

### Tela 3: Admin - Lista de Pendentes

```
┌─────────────────────────────────────┐
│  Cadastros Pendentes        [3] 🔴  │
├─────────────────────────────────────┤
│                                     │
│  ┌───────────────────────────────┐  │
│  │ Bruno Silva          [Novo]   │  │
│  │ bruno@email.com               │  │
│  │ (11) 98765-4321               │  │
│  │ Cadastrado há 2 horas         │  │
│  │                               │  │
│  │  [Ver Detalhes] [Aprovar]     │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ Maria Santos                  │  │
│  │ maria@email.com               │  │
│  │ (11) 91234-5678               │  │
│  │ Cadastrado há 1 dia           │  │
│  │                               │  │
│  │  [Ver Detalhes] [Aprovar]     │  │
│  └───────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

---

## ✅ Critérios de Aceitação

### CA1: Geração de Convite
- ✅ Admin pode gerar link único
- ✅ Link tem código seguro (UUID v4)
- ✅ Link expira em 7 dias (configurável)
- ✅ Admin pode copiar link, compartilhar WhatsApp, ou enviar email
- ✅ Link funciona mesmo sem app instalado (PWA)

### CA2: Cadastro do Aluno
- ✅ Aluno acessa link e vê tela de cadastro
- ✅ Aluno pode escolher cadastro rápido ou completo
- ✅ Formulário valida campos em tempo real
- ✅ Aluno recebe confirmação: "Aguardando aprovação"
- ✅ Email de confirmação é enviado

### CA3: Aprovação
- ✅ Admin recebe notificação de novo cadastro
- ✅ Admin pode ver lista de pendentes
- ✅ Admin pode revisar dados completos
- ✅ Admin pode aprovar, rejeitar, ou solicitar mais info
- ✅ Ao aprovar, admin vincula plano e define data início
- ✅ Aluno recebe email com credenciais
- ✅ Aluno pode fazer login imediatamente após aprovação

### CA4: Segurança
- ✅ Links expirados não funcionam
- ✅ Links usados não funcionam novamente
- ✅ Senhas são hasheadas (bcrypt)
- ✅ Rate limiting previne spam
- ✅ Dados são sanitizados (prevenção XSS)

### CA5: Performance
- ✅ Landing page carrega em < 2 segundos
- ✅ Aprovação completa em < 3 segundos
- ✅ Notificações enviadas em < 5 segundos

---

## 📊 Métricas de Sucesso

### Métricas Primárias (30 dias)
- **Taxa de Conversão:** > 70% (convites → cadastros)
- **Tempo Médio de Aprovação:** < 4 horas
- **Taxa de Aprovação:** > 85% (cadastros → aprovados)
- **Satisfação do Admin:** > 4.5/5.0 (survey)

### Métricas Secundárias (90 dias)
- **Redução de Tempo de Cadastro:** -80% (de 15min para 3min)
- **Taxa de Erro de Dados:** < 5% (vs 30% manual)
- **Taxa de Abandono no Cadastro:** < 15%
- **NPS (Net Promoter Score):** > 50

---

## 🚀 Fases de Implementação

### Fase 1: MVP (4 semanas)
**Objetivo:** Fluxo básico funcionando

**Escopo:**
- ✅ RF1: Geração de link
- ✅ RF2: Copiar link (WhatsApp/Email futuro)
- ✅ RF3: Landing page + Cadastro rápido
- ✅ RF4: Aprovação básica (sem ajuste de valor)
- ✅ RF7: Notificações email
- ✅ RNF1: Segurança básica

**Entregas:**
- Tela de convite (admin)
- Landing page de cadastro (aluno)
- Tela de aprovação (admin)
- API endpoints básicos

### Fase 2: Melhorias (2 semanas)
**Objetivo:** Funcionalidades avançadas

**Escopo:**
- ✅ RF3: Cadastro completo
- ✅ RF4: Ajuste de valor, data início personalizada
- ✅ RF5: Rejeição com motivo
- ✅ RF6: Solicitar mais informações
- ✅ RF8: Analytics básico
- ✅ RNF2: Performance otimizada

### Fase 3: Polimento (2 semanas)
**Objetivo:** UX refinada e escalabilidade

**Escopo:**
- ✅ RF2: WhatsApp/SMS integration
- ✅ RF7: Push notifications
- ✅ RF8: Dashboard de analytics completo
- ✅ RNF3: Acessibilidade (WCAG 2.1 AA)
- ✅ RNF4: Escalabilidade testada
- ✅ Testes de usabilidade

---

## 🎯 Próximos Passos

1. **Revisão do PRD** com stakeholders
2. **Priorização** de funcionalidades (MVP vs Melhorias)
3. **Design de UI/UX** (wireframes detalhados)
4. **Especificação técnica** (arquitetura, endpoints, schemas)
5. **Sprint Planning** (breakdown de tasks)
6. **Início da implementação** (Fase 1: MVP)

---

## 📚 Referências e Documentação Relacionada

- [PRD MVP Gonjiu](./prd-gonjiu-mvp.md)
- [Database Schema](./DATABASE_SCHEMA.md)
- [Design System Guide](../packages/ui/README.md)
- [API Documentation](../apps/api/README.md)

---

**Fim do Documento**

