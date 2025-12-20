# Modelo de Dados - Gonjiu

## Diagrama ER

```mermaid
erDiagram
    companies ||--o{ profiles : "has"
    companies ||--o{ graduation_levels : "has"
    companies ||--o{ products : "has"
    companies ||--o{ classes : "has"
    
    profiles ||--o{ profile_guardians : "guardian"
    profiles ||--o{ profile_guardians : "student"
    profiles ||--o{ profile_graduation_history : "has"
    profiles ||--o{ subscriptions : "has"
    profiles ||--o{ check_ins : "makes"
    
    products ||--o{ prices : "has"
    prices ||--o{ subscriptions : "used_in"
    subscriptions ||--o{ invoices : "generates"
    
    classes ||--o{ class_occurrences : "has"
    class_occurrences ||--o{ check_ins : "receives"
    
    graduation_levels ||--o{ profile_graduation_history : "awarded_in"
    
    companies {
        uuid id PK
        text name
        text pix_key
        timestamptz created_at
        timestamptz updated_at
    }
    
    profiles {
        uuid id PK "FK -> auth.users"
        uuid company_id FK
        text role "student|guardian|admin"
        text full_name
        text email
        text phone
        date birth_date
        timestamptz created_at
        timestamptz updated_at
    }
    
    profile_guardians {
        uuid id PK
        uuid guardian_id FK
        uuid student_id FK
        timestamptz created_at
    }
    
    graduation_levels {
        uuid id PK
        uuid company_id FK
        text name
        text belt_color
        integer order_index
        timestamptz created_at
    }
    
    profile_graduation_history {
        uuid id PK
        uuid profile_id FK
        uuid graduation_level_id FK
        timestamptz awarded_at
        uuid awarded_by FK
        text notes
    }
    
    products {
        uuid id PK
        uuid company_id FK
        text name
        text description
        boolean active
        timestamptz created_at
        timestamptz updated_at
    }
    
    prices {
        uuid id PK
        uuid product_id FK
        integer amount "cents"
        text currency "BRL"
        text interval_type "month"
        boolean active
        timestamptz created_at
        timestamptz updated_at
    }
    
    subscriptions {
        uuid id PK
        uuid profile_id FK
        uuid price_id FK
        text status "active|past_due|canceled"
        timestamptz current_period_start
        timestamptz current_period_end
        timestamptz created_at
        timestamptz updated_at
    }
    
    invoices {
        uuid id PK
        uuid subscription_id FK
        text status "open|paid|overdue"
        integer amount "cents"
        text currency "BRL"
        date due_date
        timestamptz paid_at
        text payment_method "pix|manual"
        text pix_key
        timestamptz created_at
        timestamptz updated_at
    }
    
    classes {
        uuid id PK
        uuid company_id FK
        text name
        text description
        integer day_of_week "0-6"
        time start_time
        time end_time
        boolean active
        timestamptz created_at
        timestamptz updated_at
    }
    
    class_occurrences {
        uuid id PK
        uuid class_id FK
        date occurrence_date
        time start_time
        time end_time
        timestamptz created_at
    }
    
    check_ins {
        uuid id PK
        uuid profile_id FK
        uuid class_occurrence_id FK
        timestamptz checked_in_at
        timestamptz created_at
    }
```

## Relacionamentos Principais

### 1. Hierarquia de Empresa
```
companies (1) ──< (N) profiles
companies (1) ──< (N) graduation_levels
companies (1) ──< (N) products
companies (1) ──< (N) classes
```

### 2. Sistema de Usuários e Permissões
```
profiles (N) ──< (N) profiles [via profile_guardians]
  - guardian_id -> profiles (guardian)
  - student_id -> profiles (student)
```

### 3. Sistema de Graduação
```
profiles (N) ──< (N) graduation_levels [via profile_graduation_history]
  - Histórico de graduações do aluno
  - Quem concedeu (awarded_by)
```

### 4. Sistema de Cobrança (Stripe-like)
```
products (1) ──< (N) prices
prices (1) ──< (N) subscriptions
subscriptions (1) ──< (N) invoices
```

### 5. Sistema de Aulas e Presença
```
classes (1) ──< (N) class_occurrences
class_occurrences (N) ──< (N) profiles [via check_ins]
```

## Fluxos Principais

### Check-in
1. Aluno tenta fazer check-in em `class_occurrence`
2. Sistema valida `subscription.status` (active ou past_due dentro da tolerância)
3. Cria registro em `check_ins`

### Geração de Faturas
1. Job `generate-invoices` roda diariamente
2. Busca `subscriptions` com `current_period_end <= hoje`
3. Cria `invoice` com status `open`
4. Atualiza `subscription.current_period_start` e `current_period_end`

### Inadimplência
1. Job `mark-overdue-invoices` roda diariamente
2. Busca `invoices` com `status = 'open'` e `due_date < hoje`
3. Atualiza `invoice.status = 'overdue'`
4. Atualiza `subscription.status = 'past_due'`

### Pagamento
1. Admin ou Guardian marca `invoice` como pago
2. Atualiza `invoice.status = 'paid'` e `invoice.paid_at`
3. Atualiza `subscription.status = 'active'`

## Regras de Negócio

### RLS (Row Level Security)
- Todos os dados são isolados por `company_id`
- Alunos só veem seus próprios dados
- Guardians só veem dados dos alunos vinculados
- Admins veem todos os dados da empresa

### Check-in
- Um check-in por `class_occurrence` por aluno
- Permitido apenas se `subscription.status = 'active'` ou `past_due` dentro de 7 dias
- Registro imutável após criação

### Faturas
- Geradas automaticamente ao fim do ciclo
- Imutáveis após pagamento
- Status: `open` → `paid` ou `overdue`

### Assinaturas
- Estados: `active`, `past_due`, `canceled`
- Período atual controlado por `current_period_start` e `current_period_end`

