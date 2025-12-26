# PRD: Contato de Emergência e Observações Médicas

**Versão:** 1.0  
**Data:** 2025-01-27  
**Status:** Proposta

---

## 1. Visão Geral

Este documento descreve a funcionalidade para adicionar informações de contato de emergência e observações médicas aos perfis de alunos. Essas informações são importantes para professores e administradores gerenciarem a segurança e o bem-estar dos alunos durante as aulas.

---

## 2. Objetivo

Permitir que alunos (ou seus responsáveis) informem dados de contato de emergência e observações médicas relevantes, tornando essas informações acessíveis para professores e administradores quando necessário.

---

## 3. Requisitos Funcionais

### 3.1 Contato de Emergência

**RF-001:** Todo aluno deve ter a capacidade de informar um contato de emergência.

**RF-002:** O contato de emergência deve conter os seguintes campos:
- **Nome/Apelido** (texto, obrigatório se contato for informado)
- **Telefone** (texto, obrigatório se contato for informado)

**RF-003:** O contato de emergência é **opcional** (não obrigatório).

**RF-004:** Se o aluno informar um contato de emergência, ambos os campos (nome/apelido e telefone) devem ser preenchidos.

**RF-005:** O telefone deve seguir o formato brasileiro: `(XX) XXXXX-XXXX` ou `(XX) XXXX-XXXX`.

### 3.2 Observações Médicas

**RF-006:** Todo aluno deve ter a capacidade de informar observações médicas.

**RF-007:** As observações médicas devem ser um campo de texto livre (textarea).

**RF-008:** As observações médicas são **opcionais** (não obrigatórias).

**RF-009:** O campo de observações médicas deve suportar múltiplas linhas.

### 3.3 Visualização e Edição

**RF-010:** Alunos devem poder visualizar e editar seus próprios dados de contato de emergência e observações médicas.

**RF-011:** Professores e administradores devem poder visualizar os dados de contato de emergência e observações médicas de todos os alunos da empresa.

**RF-012:** Professores e administradores devem poder editar os dados de contato de emergência e observações médicas de alunos.

**RF-013:** Responsáveis (guardians) devem poder visualizar e editar os dados de contato de emergência e observações médicas dos alunos vinculados.

**RF-014:** As informações devem ser exibidas de forma clara e acessível na tela de detalhes do aluno.

---

## 4. Requisitos Não Funcionais

**RNF-001:** Os dados devem ser armazenados de forma segura, respeitando a privacidade do aluno.

**RNF-002:** As informações devem ser exibidas apenas para usuários autorizados (RLS).

**RNF-003:** A interface deve ser intuitiva e fácil de usar.

**RNF-004:** O campo de telefone deve ter máscara automática durante a digitação.

---

## 5. Modelo de Dados

### 5.1 Alteração na Tabela `profiles`

Adicionar os seguintes campos à tabela `profiles`:

```sql
ALTER TABLE profiles
  ADD COLUMN emergency_contact_name TEXT,
  ADD COLUMN emergency_contact_phone TEXT,
  ADD COLUMN medical_notes TEXT;
```

**Campos:**
- `emergency_contact_name`: Nome ou apelido do contato de emergência (TEXT, nullable)
- `emergency_contact_phone`: Telefone do contato de emergência (TEXT, nullable)
- `medical_notes`: Observações médicas (TEXT, nullable)

**Validações:**
- Se `emergency_contact_name` for informado, `emergency_contact_phone` também deve ser informado.
- Se `emergency_contact_phone` for informado, `emergency_contact_name` também deve ser informado.
- Ambos os campos podem ser NULL (opcionais).

---

## 6. Regras de Negócio

**RN-001:** O contato de emergência só é válido se ambos os campos (nome e telefone) estiverem preenchidos.

**RN-002:** Se o usuário tentar salvar apenas um dos campos do contato de emergência, o sistema deve exibir um erro.

**RN-003:** O campo de observações médicas pode ser salvo independentemente do contato de emergência.

**RN-004:** As informações devem ser atualizadas no campo `updated_at` da tabela `profiles` quando modificadas.

---

## 7. Interface do Usuário

### 7.1 Tela de Edição do Aluno (Admin/Professor)

**Localização:** `apps/mobile/app/(admin)/students/[id].tsx`

**Alterações:**
- Adicionar uma nova seção "Informações de Emergência" após a seção de dados pessoais.
- A seção deve conter:
  - Campo "Nome/Apelido do Contato" (Input)
  - Campo "Telefone do Contato" (Input com máscara)
  - Campo "Observações Médicas" (TextArea)

**Layout:**
```
[Card: Informações de Emergência]
  - Nome/Apelido do Contato
  - Telefone do Contato
  - Observações Médicas
```

### 7.2 Tela de Perfil do Aluno (Student)

**Localização:** `apps/mobile/app/(student)/profile/edit.tsx` (se existir)

**Alterações:**
- Adicionar os mesmos campos na tela de edição de perfil do aluno.

### 7.3 Visualização (Read-only)

**Localização:** Tela de detalhes do aluno

**Alterações:**
- Exibir as informações de forma clara e destacada.
- Se não houver informações, exibir mensagem: "Nenhuma informação de emergência cadastrada".

---

## 8. Permissões e Segurança

### 8.1 Row Level Security (RLS)

As políticas RLS existentes para a tabela `profiles` já cobrem esses novos campos, pois eles fazem parte da mesma tabela.

**Políticas existentes que se aplicam:**
- Usuários podem visualizar seu próprio perfil
- Professores e admins podem visualizar perfis da empresa
- Guardians podem visualizar perfis dos alunos vinculados

### 8.2 Validação de Acesso

- **Aluno:** Pode editar apenas seu próprio perfil
- **Professor/Admin:** Pode editar qualquer perfil da empresa
- **Guardian:** Pode editar perfis dos alunos vinculados

---

## 9. API

### 9.1 Endpoints Existentes

Os endpoints existentes de atualização de perfil (`PATCH /profiles/:id`) já suportarão os novos campos automaticamente, desde que:
- Os tipos TypeScript sejam atualizados
- A validação seja adicionada

### 9.2 Validação

Adicionar validação no endpoint de atualização:
- Se `emergency_contact_name` for fornecido, `emergency_contact_phone` deve ser fornecido.
- Se `emergency_contact_phone` for fornecido, `emergency_contact_name` deve ser fornecido.

---

## 10. Tipos TypeScript

### 10.1 Atualização do Schema

**Arquivo:** `packages/types/src/index.ts`

Atualizar `ProfileSchema` e `UpdateProfileSchema`:

```typescript
export const ProfileSchema = z.object({
  // ... campos existentes
  emergency_contact_name: z.string().nullable(),
  emergency_contact_phone: z.string().nullable(),
  medical_notes: z.string().nullable(),
});

export const UpdateProfileSchema = z.object({
  // ... campos existentes
  emergency_contact_name: z.string().nullable().optional(),
  emergency_contact_phone: z.string().nullable().optional(),
  medical_notes: z.string().nullable().optional(),
}).refine(
  (data) => {
    const hasName = data.emergency_contact_name !== undefined && data.emergency_contact_name !== null;
    const hasPhone = data.emergency_contact_phone !== undefined && data.emergency_contact_phone !== null;
    if (hasName && !hasPhone) return false;
    if (hasPhone && !hasName) return false;
    return true;
  },
  {
    message: "Nome e telefone do contato de emergência devem ser informados juntos",
  }
);
```

---

## 11. Casos de Uso

### UC-001: Aluno cadastra contato de emergência
1. Aluno acessa a tela de edição de perfil
2. Preenche nome/apelido do contato
3. Preenche telefone do contato
4. Salva as alterações
5. Sistema valida que ambos os campos estão preenchidos
6. Dados são salvos com sucesso

### UC-002: Professor visualiza informações de emergência
1. Professor acessa a lista de alunos
2. Seleciona um aluno
3. Visualiza a seção "Informações de Emergência"
4. Vê o contato de emergência e observações médicas (se houver)

### UC-003: Aluno remove contato de emergência
1. Aluno acessa a tela de edição de perfil
2. Limpa os campos de contato de emergência
3. Salva as alterações
4. Sistema remove as informações

### UC-004: Responsável atualiza observações médicas
1. Responsável acessa o perfil do aluno vinculado
2. Edita o campo de observações médicas
3. Salva as alterações
4. Dados são atualizados

---

## 12. Testes

### 12.1 Testes de Validação
- [ ] Tentar salvar apenas nome do contato (deve falhar)
- [ ] Tentar salvar apenas telefone do contato (deve falhar)
- [ ] Salvar ambos os campos (deve funcionar)
- [ ] Salvar observações médicas sem contato (deve funcionar)
- [ ] Remover contato de emergência (deve funcionar)

### 12.2 Testes de Permissão
- [ ] Aluno edita seu próprio perfil (deve funcionar)
- [ ] Aluno tenta editar perfil de outro aluno (deve falhar)
- [ ] Professor edita perfil de aluno (deve funcionar)
- [ ] Admin edita perfil de aluno (deve funcionar)
- [ ] Guardian edita perfil de aluno vinculado (deve funcionar)

### 12.3 Testes de Interface
- [ ] Máscara de telefone funciona corretamente
- [ ] Campos são exibidos corretamente na tela de detalhes
- [ ] Mensagem de "não cadastrado" aparece quando não há dados

---

## 13. Priorização

**Prioridade:** Alta  
**Complexidade:** Baixa  
**Tempo Estimado:** 4-6 horas

**Justificativa:**
- Funcionalidade importante para segurança dos alunos
- Implementação direta (apenas adicionar campos)
- Não requer mudanças arquiteturais significativas

---

## 14. Dependências

- Nenhuma dependência externa
- Utiliza infraestrutura existente (Supabase, RLS, tipos TypeScript)

---

## 15. Riscos e Mitigações

**Risco 1:** Usuários podem não preencher as informações  
**Mitigação:** Tornar os campos opcionais, mas destacar a importância

**Risco 2:** Dados sensíveis (observações médicas)  
**Mitigação:** RLS já garante que apenas usuários autorizados vejam os dados

---

## 16. Próximos Passos

1. Criar migration para adicionar campos no banco
2. Atualizar tipos TypeScript
3. Atualizar interface de edição de aluno (admin)
4. Atualizar interface de perfil do aluno (student)
5. Adicionar validação na API
6. Testar funcionalidade completa

---

## 17. Notas Adicionais

- Esta funcionalidade é a primeira de duas solicitadas
- A segunda funcionalidade será documentada em PRD separado
- Os campos são opcionais para não bloquear o cadastro de alunos existentes

