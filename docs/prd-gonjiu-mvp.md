**Produto:** Gonjiu

**Versão:** MVP — v1.0

**Status:** Verdade absoluta do escopo

**Mercado inicial:** Escolas de Jiu-Jitsu (com forte presença de turmas infantis)

**Usuários:** Alunos, Pais/Responsáveis, Professores/Admins

---

## 1. Objetivo do Produto

Construir um sistema **operacional e financeiro** para escolas de jiu-jitsu que:

- controla presença e progresso dos alunos,
- automatiza cobrança recorrente,
- funciona bem para **alunos adultos e crianças**,
- atende o **pagador real (pai/responsável)**,
- elimina controle manual (Excel + WhatsApp).

O MVP deve ser **usável, vendável e operável** por uma escola real durante 30 dias.

---

## 2. O que o MVP NÃO é

Este MVP **não tem como objetivo**:

- replicar feature parity de BJJ Control ou JoinMaat,
- resolver todos os edge cases do negócio,
- ter UX premium ou gamificação avançada,
- ter cobrança automática via gateway,
- suportar regras complexas de planos e descontos.

Tudo isso é **fora de escopo por definição**.

---

## 3. Problemas Resolvidos

### Para a escola

- Falta de clareza sobre inadimplência
- Cobrança manual não auditável
- Controle frágil de presença e graduação
- Dependência de memória/planilha

### Para o aluno

- Não sabe se está em dia
- Não enxerga progresso
- Experiência mobile ruim

### Para o pai/responsável

- Não sabe se o filho pode treinar
- Não tem visão clara de cobrança
- Comunicação financeira fragmentada

---

## 4. Personas

### 4.1 Aluno

- Pode ser adulto ou criança
- Realiza check-in (quando permitido)
- Acompanha progresso

---

### 4.2 Pai / Responsável (Guardian)

- Pagador real
- Pode gerenciar **um ou mais alunos**
- Não opera a escola
- Não interfere em aulas ou graduações

---

### 4.3 Admin / Professor

- Opera a escola
- Cria planos, aulas e alunos
- Controla presença, progresso e cobrança

---

## 5. Papéis e Permissões

### Papéis do sistema

- `student`
- `guardian`
- `admin`

---

### Permissões resumidas

| Ação | Aluno | Responsável | Admin |
| --- | --- | --- | --- |
| Login | ✅ | ✅ | ✅ |
| Ver aulas | ✅ | ✅ | ✅ |
| Fazer check-in | ✅ | ❌ | ✅ |
| Ver progresso | ✅ | ✅ | ✅ |
| Ver faturas | ✅ | ✅ | ✅ |
| Copiar Pix | ✅ | ✅ | ❌ |
| Confirmar pagamento | ❌ | ✅ (informativo) | ✅ |
| Criar aulas | ❌ | ❌ | ✅ |
| Criar planos | ❌ | ❌ | ✅ |

---

## 6. Casos de Uso (Use Cases)

### UC01 — Login

**Atores:** Aluno, Responsável, Admin

Usuário autentica e acessa sua área correspondente.

---

### UC02 — Responsável seleciona aluno

**Ator:** Responsável

Se possuir mais de um aluno vinculado, seleciona qual deseja visualizar.

---

### UC03 — Visualização de aulas

**Atores:** Aluno, Responsável

Lista de aulas da semana (somente leitura para responsável).

---

### UC04 — Check-in do aluno

**Ator:** Aluno

**Regra crítica:**

Check-in permitido apenas se assinatura:

- `active`, ou
- `past_due` dentro do período de tolerância.

---

### UC05 — Visualização de progresso

**Atores:** Aluno, Responsável

- Graduação atual
- Histórico de presenças
- Histórico de graduações

---

### UC06 — Visualização de faturas

**Atores:** Aluno, Responsável

- Lista de faturas
- Status (paga, pendente, vencida)
- Copiar chave Pix

---

### UC07 — Confirmação de pagamento

**Ator:** Responsável

Responsável informa pagamento realizado (não quita automaticamente).

---

### UC08 — Admin cria plano e preço

**Ator:** Admin

Cria produto e preço recorrente (modelo Stripe-like).

---

### UC09 — Admin cria aluno e assinatura

**Ator:** Admin

- Cria aluno
- Vincula plano/preço
- Cria assinatura ativa

---

### UC10 — Geração automática de faturas

**Ator:** Sistema

Job diário que:

- verifica assinaturas ativas,
- gera nova fatura ao fim do ciclo,
- atualiza período da assinatura.

---

### UC11 — Inadimplência

**Ator:** Sistema

- Marca fatura vencida
- Atualiza assinatura para `past_due`
- Bloqueia check-in do aluno

---

### UC12 — Admin quita fatura

**Ator:** Admin

Marca fatura como paga e regulariza assinatura.

---

## 7. Requisitos Funcionais

### 7.1 Autenticação

- Login obrigatório
- Sessão persistente
- Logout

---

### 7.2 Gestão de Aulas

- Criar aula
- Listar por data
- Associar presenças

---

### 7.3 Check-in

- Um check-in por aula
- Validação de assinatura
- Registro imutável

---

### 7.4 Progresso do Aluno

- Graduação atual
- Histórico de graduações
- Histórico de presenças

---

### 7.5 Produtos, Preços e Assinaturas (Stripe-like)

### Produtos

- Representam o serviço (ex: Jiu-Jitsu Mensal)

### Preços

- Valor
- Periodicidade (mensal)
- Moeda
- Ativo/inativo

### Assinaturas

- Ligadas ao aluno
- Estados:
    - `active`
    - `past_due`
    - `canceled`
- Ciclo atual (start/end)

---

### 7.6 Faturas

- Geradas automaticamente
- Status:
    - `open`
    - `paid`
    - `overdue`
- Valor
- Vencimento
- Forma de pagamento (`pix`, `manual`)

---

### 7.7 Cobrança Automática

- Jobs diários:
    - `generate_invoices`
    - `mark_overdue_invoices`
- Nenhuma cobrança síncrona

---

### 7.8 Responsável (Guardian)

- Login próprio
- Vínculo explícito com alunos
- Acesso somente leitura (exceto confirmação de pagamento)
- Nunca faz check-in

---

## 8. Requisitos Não Funcionais

### Segurança

- RLS por `company`
- Responsável só acessa alunos vinculados
- Aluno só acessa seus dados

---

### Confiabilidade

- Faturas imutáveis após pagamento
- Histórico auditável
- Sem delete físico

---

### Performance

- Check-in < 500ms
- Jobs idempotentes

---

### Escalabilidade

- Arquitetura preparada para:
    - aulas avulsas
    - seminários
    - produtos físicos (V2)

---

## 9. Modelo de Dados (Resumo)

### Tabelas principais

- `companies`
- `profiles` (roles: student, guardian, admin)
- `profile_guardians`
- `classes`
- `class_occurrences`
- `check_ins`
- `products`
- `prices`
- `subscriptions`
- `invoices`
- `graduation_levels`
- `profile_graduation_history`

---

## 10. Métricas de Sucesso do MVP

- Escola operando sem Excel
- Pais pagando via sistema
- Alunos fazendo check-in sozinhos
- Faturas geradas automaticamente
- Inadimplência visível e controlada

---

## 11. Critério de MVP Pronto

O MVP está pronto quando:

- Uma escola real opera por 30 dias
- Pais conseguem acompanhar e pagar
- Check-in é bloqueado corretamente
- Nenhuma cobrança depende de controle externo

---

## 12. Regra Final de Escopo

Se uma funcionalidade:

- não impacta **presença**,
- não impacta **progresso**,
- não impacta **cobrança**,

👉 **não entra no MVP.**

---