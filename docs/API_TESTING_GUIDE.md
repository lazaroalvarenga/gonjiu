# API Testing Guide

Este documento lista todas as rotas da API e como testá-las.

## Base URL

- Local: `http://localhost:3001`
- Mobile (local network): `http://YOUR_LOCAL_IP:3001`

## Autenticação

A maioria das rotas requer autenticação via Bearer token no header:

```bash
Authorization: Bearer <access_token>
```

## Testando as Rotas

### 1. Health Check

```bash
curl http://localhost:3001/health
```

---

## Autenticação

### POST /auth/send-otp

Envia código OTP para o email.

```bash
curl -X POST http://localhost:3001/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "lazaro@gonjiu.app"}'
```

### POST /auth/verify-otp

Verifica código OTP e retorna tokens de acesso.

```bash
curl -X POST http://localhost:3001/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "lazaro@gonjiu.app", "code": "123456"}'
```

**Response:** Retorna `access_token`, `refresh_token` e `user`.

### GET /auth/me

Obtém perfil do usuário autenticado.

```bash
curl http://localhost:3001/auth/me \
  -H "Authorization: Bearer <access_token>"
```

### POST /auth/logout

Encerra sessão do usuário.

```bash
curl -X POST http://localhost:3001/auth/logout \
  -H "Authorization: Bearer <access_token>"
```

### POST /auth/check-email

Verifica se um email existe no sistema.

```bash
curl -X POST http://localhost:3001/auth/check-email \
  -H "Content-Type: application/json" \
  -d '{"email": "lazaro@gonjiu.app"}'
```

---

## Companies

### GET /companies

Obtém dados da company do usuário autenticado.

```bash
curl http://localhost:3001/companies \
  -H "Authorization: Bearer <access_token>"
```

### PATCH /companies

Atualiza dados da company (admin only).

```bash
curl -X PATCH http://localhost:3001/companies \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Academia de Jiu-Jitsu",
    "pix_key": "chave-pix@exemplo.com"
  }'
```

---

## Profiles

### GET /profiles

Lista perfis (admin vê todos da company, outros veem apenas o próprio).

```bash
# Lista todos (admin)
curl http://localhost:3001/profiles \
  -H "Authorization: Bearer <access_token>"

# Filtrar por role
curl "http://localhost:3001/profiles?role=student" \
  -H "Authorization: Bearer <access_token>"
```

### GET /profiles/:id

Obtém detalhes de um perfil.

```bash
curl http://localhost:3001/profiles/<profile_id> \
  -H "Authorization: Bearer <access_token>"
```

### POST /profiles

Cria novo perfil (admin only). Cria usuário no Auth + perfil.

```bash
curl -X POST http://localhost:3001/profiles \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "aluno@exemplo.com",
    "full_name": "João Silva",
    "role": "student",
    "company_id": "<company_id>",
    "phone": "+5511999999999",
    "birth_date": "2010-01-15"
  }'
```

### PATCH /profiles/:id

Atualiza perfil (admin only).

```bash
curl -X PATCH http://localhost:3001/profiles/<profile_id> \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "João Silva Santos",
    "phone": "+5511888888888"
  }'
```

### DELETE /profiles/:id

Deleta perfil (admin only). Deleta do Auth + perfil.

```bash
curl -X DELETE http://localhost:3001/profiles/<profile_id> \
  -H "Authorization: Bearer <access_token>"
```

---

## Profile Guardians

### GET /profile-guardians

Lista relações guardian-student.

```bash
# Lista todas (respeitando permissões)
curl http://localhost:3001/profile-guardians \
  -H "Authorization: Bearer <access_token>"

# Filtrar por guardian
curl "http://localhost:3001/profile-guardians?guardianId=<guardian_id>" \
  -H "Authorization: Bearer <access_token>"

# Filtrar por student
curl "http://localhost:3001/profile-guardians?studentId=<student_id>" \
  -H "Authorization: Bearer <access_token>"
```

### GET /profile-guardians/:id

Obtém detalhes de uma relação.

```bash
curl http://localhost:3001/profile-guardians/<relationship_id> \
  -H "Authorization: Bearer <access_token>"
```

### POST /profile-guardians

Cria relação guardian-student (admin only).

```bash
curl -X POST http://localhost:3001/profile-guardians \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "guardian_id": "<guardian_profile_id>",
    "student_id": "<student_profile_id>"
  }'
```

### DELETE /profile-guardians/:id

Deleta relação guardian-student (admin only).

```bash
curl -X DELETE http://localhost:3001/profile-guardians/<relationship_id> \
  -H "Authorization: Bearer <access_token>"
```

---

## Products

### GET /products

Lista produtos da company.

```bash
# Lista todos
curl http://localhost:3001/products \
  -H "Authorization: Bearer <access_token>"

# Filtrar por active
curl "http://localhost:3001/products?active=true" \
  -H "Authorization: Bearer <access_token>"
```

### GET /products/:id

Obtém detalhes de um produto.

```bash
curl http://localhost:3001/products/<product_id> \
  -H "Authorization: Bearer <access_token>"
```

### POST /products

Cria produto (admin only).

```bash
curl -X POST http://localhost:3001/products \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mensalidade Jiu-Jitsu",
    "description": "Plano mensal de jiu-jitsu",
    "active": true
  }'
```

### PATCH /products/:id

Atualiza produto (admin only).

```bash
curl -X PATCH http://localhost:3001/products/<product_id> \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mensalidade Jiu-Jitsu Premium",
    "active": false
  }'
```

### DELETE /products/:id

Deleta produto (admin only). Não permite deletar se tiver preços ativos.

```bash
curl -X DELETE http://localhost:3001/products/<product_id> \
  -H "Authorization: Bearer <access_token>"
```

---

## Prices

### GET /prices/product/:productId

Lista preços de um produto.

```bash
curl http://localhost:3001/prices/product/<product_id> \
  -H "Authorization: Bearer <access_token>"
```

### GET /prices/:id

Obtém detalhes de um preço.

```bash
curl http://localhost:3001/prices/<price_id> \
  -H "Authorization: Bearer <access_token>"
```

### POST /prices

Cria preço (admin only).

```bash
curl -X POST http://localhost:3001/prices \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": "<product_id>",
    "amount": 15000,
    "currency": "BRL",
    "interval_type": "month",
    "active": true
  }'
```

### PATCH /prices/:id

Atualiza preço (admin only).

```bash
curl -X PATCH http://localhost:3001/prices/<price_id> \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 18000,
    "active": false
  }'
```

### DELETE /prices/:id

Deleta preço (admin only). Não permite deletar se tiver assinaturas ativas.

```bash
curl -X DELETE http://localhost:3001/prices/<price_id> \
  -H "Authorization: Bearer <access_token>"
```

---

## Subscriptions

### GET /subscriptions

Lista assinaturas.

```bash
# Lista todas (respeitando permissões)
curl http://localhost:3001/subscriptions \
  -H "Authorization: Bearer <access_token>"

# Filtrar por profile
curl "http://localhost:3001/subscriptions?profileId=<profile_id>" \
  -H "Authorization: Bearer <access_token>"
```

### GET /subscriptions/:id

Obtém detalhes de uma assinatura.

```bash
curl http://localhost:3001/subscriptions/<subscription_id> \
  -H "Authorization: Bearer <access_token>"
```

### POST /subscriptions

Cria assinatura (admin only).

```bash
curl -X POST http://localhost:3001/subscriptions \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "profile_id": "<profile_id>",
    "price_id": "<price_id>",
    "current_period_start": "2024-01-01T00:00:00Z",
    "current_period_end": "2024-02-01T00:00:00Z",
    "status": "active"
  }'
```

### PATCH /subscriptions/:id

Atualiza assinatura (admin only).

```bash
curl -X PATCH http://localhost:3001/subscriptions/<subscription_id> \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "canceled"
  }'
```

---

## Classes

### GET /classes

Lista aulas da company.

```bash
# Lista todas
curl http://localhost:3001/classes \
  -H "Authorization: Bearer <access_token>"

# Filtrar por active
curl "http://localhost:3001/classes?active=true" \
  -H "Authorization: Bearer <access_token>"
```

### GET /classes/:id

Obtém detalhes de uma aula.

```bash
curl http://localhost:3001/classes/<class_id> \
  -H "Authorization: Bearer <access_token>"
```

### GET /classes/:id/occurrences

Lista ocorrências de uma aula.

```bash
# Lista todas
curl http://localhost:3001/classes/<class_id>/occurrences \
  -H "Authorization: Bearer <access_token>"

# Filtrar por data
curl "http://localhost:3001/classes/<class_id>/occurrences?startDate=2024-01-01&endDate=2024-01-31" \
  -H "Authorization: Bearer <access_token>"
```

### POST /classes

Cria aula (admin only).

```bash
curl -X POST http://localhost:3001/classes \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jiu-Jitsu Iniciantes",
    "description": "Aula para iniciantes",
    "day_of_week": 1,
    "start_time": "19:00:00",
    "end_time": "20:30:00",
    "active": true
  }'
```

**day_of_week:** 0 = Domingo, 1 = Segunda, ..., 6 = Sábado

### PATCH /classes/:id

Atualiza aula (admin only).

```bash
curl -X PATCH http://localhost:3001/classes/<class_id> \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jiu-Jitsu Avançado",
    "active": false
  }'
```

### DELETE /classes/:id

Deleta aula (admin only). Não permite deletar se tiver ocorrências futuras.

```bash
curl -X DELETE http://localhost:3001/classes/<class_id> \
  -H "Authorization: Bearer <access_token>"
```

---

## Class Occurrences

### GET /class-occurrences

Lista ocorrências de aulas.

```bash
# Lista todas
curl http://localhost:3001/class-occurrences \
  -H "Authorization: Bearer <access_token>"

# Filtrar por data
curl "http://localhost:3001/class-occurrences?startDate=2024-01-01&endDate=2024-01-31" \
  -H "Authorization: Bearer <access_token>"

# Filtrar por class
curl "http://localhost:3001/class-occurrences?classId=<class_id>" \
  -H "Authorization: Bearer <access_token>"
```

### GET /class-occurrences/:id

Obtém detalhes de uma ocorrência.

```bash
curl http://localhost:3001/class-occurrences/<occurrence_id> \
  -H "Authorization: Bearer <access_token>"
```

### POST /class-occurrences

Cria ocorrência de aula (admin only).

```bash
curl -X POST http://localhost:3001/class-occurrences \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "class_id": "<class_id>",
    "occurrence_date": "2024-01-15",
    "start_time": "19:00:00",
    "end_time": "20:30:00"
  }'
```

### DELETE /class-occurrences/:id

Deleta ocorrência (admin only). Apenas ocorrências futuras, sem check-ins.

```bash
curl -X DELETE http://localhost:3001/class-occurrences/<occurrence_id> \
  -H "Authorization: Bearer <access_token>"
```

---

## Graduations

### GET /graduations

Lista níveis de graduação da company.

```bash
curl http://localhost:3001/graduations \
  -H "Authorization: Bearer <access_token>"
```

### GET /graduations/history/:profileId

Lista histórico de graduações de um aluno.

```bash
curl http://localhost:3001/graduations/history/<profile_id> \
  -H "Authorization: Bearer <access_token>"
```

### POST /graduations/promote

Promove aluno para novo nível (admin only).

```bash
curl -X POST http://localhost:3001/graduations/promote \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "profile_id": "<profile_id>",
    "graduation_level_id": "<graduation_level_id>",
    "notes": "Promovido após exame"
  }'
```

---

## Check-ins

Já implementado (ver arquivo existente).

---

## Invoices

Já implementado (ver arquivo existente).

---

## Fluxo Completo de Teste

### 1. Login

```bash
# Enviar OTP
curl -X POST http://localhost:3001/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "lazaro@gonjiu.app"}'

# Verificar OTP (substitua <code> pelo código recebido)
curl -X POST http://localhost:3001/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "lazaro@gonjiu.app", "code": "<code>"}'
```

Salve o `access_token` retornado.

### 2. Atualizar Company (TASK 1 do onboarding)

```bash
curl -X PATCH http://localhost:3001/companies \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Academia de Jiu-Jitsu",
    "pix_key": "chave-pix@exemplo.com"
  }'
```

### 3. Criar Produto e Preço (TASK 2 do onboarding)

```bash
# Criar produto
curl -X POST http://localhost:3001/products \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mensalidade Jiu-Jitsu",
    "description": "Plano mensal",
    "active": true
  }'

# Criar preço (substitua <product_id> pelo ID retornado)
curl -X POST http://localhost:3001/prices \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": "<product_id>",
    "amount": 15000,
    "currency": "BRL",
    "interval_type": "month",
    "active": true
  }'
```

### 4. Criar Aluno e Assinatura (TASK 3 do onboarding)

```bash
# Criar perfil de aluno
curl -X POST http://localhost:3001/profiles \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "aluno@exemplo.com",
    "full_name": "João Silva",
    "role": "student",
    "company_id": "<company_id>",
    "birth_date": "2010-01-15"
  }'

# Criar assinatura (substitua os IDs)
curl -X POST http://localhost:3001/subscriptions \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "profile_id": "<profile_id>",
    "price_id": "<price_id>",
    "current_period_start": "2024-01-01T00:00:00Z",
    "current_period_end": "2024-02-01T00:00:00Z",
    "status": "active"
  }'
```

---

## Notas

- Todos os valores monetários estão em **centavos** (ex: R$ 150,00 = 15000)
- Datas devem estar no formato ISO 8601 (YYYY-MM-DD ou YYYY-MM-DDTHH:mm:ssZ)
- Horários devem estar no formato HH:MM:SS
- `day_of_week`: 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
- Validações de negócio estão implementadas (ex: não deletar produto com preços ativos)

