# Scripts SQL - Gonjiu

Scripts úteis para desenvolvimento e testes.

## 📋 Scripts Disponíveis

### 1. `create-student-profile.sql`
Cria um perfil de aluno vinculado a um perfil admin existente.

**Uso:**
```sql
-- Execute no SQL Editor do Supabase
-- Ajuste o email do aluno e nome conforme necessário
```

**Pré-requisitos:**
- Ter um perfil admin criado (ex: `lazaro@gonjiu.com`)
- Ter um usuário criado no Authentication do Supabase com o email do aluno

---

### 2. `populate-test-data.sql` ⭐ **RECOMENDADO**
Popula dados de teste completos para tornar a experiência mais tangível.

**O que cria:**
- ✅ Produto e Preço (Plano Mensal - R$ 150,00)
- ✅ Assinatura ativa para o aluno
- ✅ Faturas (paga, pendente, vencida)
- ✅ Classe de Jiu-Jitsu Adulto
- ✅ 24 Class Occurrences (12 passadas + 12 futuras)
- ✅ Check-ins históricos (últimas 8 aulas, ~70% de presença)
- ✅ Chave PIX da empresa (se não tiver)

**Uso:**
```sql
-- Execute no SQL Editor do Supabase
-- O script detecta automaticamente os IDs necessários
```

**Pré-requisitos:**
- ✅ Perfil admin criado (ex: `lazaro@gonjiu.com`)
- ✅ Perfil aluno criado (ex: `lazaro+aluno@gonjiu.com`)

**Resultado:**
Após executar, o aluno terá:
- Assinatura ativa válida
- 3 faturas (1 paga, 1 pendente, 1 vencida)
- Histórico de check-ins
- Aulas futuras para fazer check-in
- Aulas passadas com histórico

---

## 🚀 Fluxo Recomendado

1. **Criar perfil admin** (via app ou manualmente)
2. **Criar usuário aluno no Authentication** (Supabase Dashboard)
3. **Executar `create-student-profile.sql`** (criar perfil aluno)
4. **Executar `populate-test-data.sql`** (popular dados de teste)

---

## 🔍 Verificar Dados

Após executar os scripts, você pode verificar os dados criados:

```sql
-- Ver assinatura
SELECT * FROM subscriptions 
WHERE profile_id = (SELECT id FROM profiles WHERE email = 'lazaro+aluno@gonjiu.com');

-- Ver faturas
SELECT * FROM invoices i
JOIN subscriptions s ON s.id = i.subscription_id
WHERE s.profile_id = (SELECT id FROM profiles WHERE email = 'lazaro+aluno@gonjiu.com');

-- Ver check-ins
SELECT * FROM check_ins
WHERE profile_id = (SELECT id FROM profiles WHERE email = 'lazaro+aluno@gonjiu.com');

-- Ver aulas
SELECT * FROM class_occurrences co
JOIN classes c ON c.id = co.class_id
WHERE c.company_id = (SELECT company_id FROM profiles WHERE email = 'lazaro@gonjiu.com');
```

---

## ⚠️ Notas

- Os scripts são **idempotentes** (podem ser executados múltiplas vezes)
- Use `ON CONFLICT DO NOTHING` para evitar duplicatas
- Ajuste os emails conforme seu ambiente
- Os dados são criados para facilitar testes, não para produção

---

## 🧹 Limpar Dados de Teste

Se precisar limpar os dados de teste:

```sql
-- CUIDADO: Isso apaga TODOS os dados relacionados ao aluno
DELETE FROM check_ins WHERE profile_id = (SELECT id FROM profiles WHERE email = 'lazaro+aluno@gonjiu.com');
DELETE FROM invoices WHERE subscription_id IN (SELECT id FROM subscriptions WHERE profile_id = (SELECT id FROM profiles WHERE email = 'lazaro+aluno@gonjiu.com'));
DELETE FROM subscriptions WHERE profile_id = (SELECT id FROM profiles WHERE email = 'lazaro+aluno@gonjiu.com');
```

