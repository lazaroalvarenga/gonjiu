# Proposta de Implementação: Contato de Emergência e Observações Médicas

**Baseado em:** [PRD - Contato de Emergência e Observações Médicas](./STUDENT_EMERGENCY_CONTACT_PRD.md)

---

## Resumo Executivo

Esta proposta detalha a implementação da funcionalidade de contato de emergência e observações médicas para alunos. A implementação envolve:

1. Migration do banco de dados
2. Atualização de tipos TypeScript
3. Atualização da interface mobile (admin e student)
4. Validação na API
5. Testes

**Tempo estimado:** 4-6 horas  
**Complexidade:** Baixa  
**Prioridade:** Alta

---

## 1. Migration do Banco de Dados

### 1.1 Criar Migration

**Arquivo:** `supabase/migrations/20240101000013_add_emergency_contact_fields.sql`

```sql
-- Add emergency contact and medical notes fields to profiles table
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT,
  ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT,
  ADD COLUMN IF NOT EXISTS medical_notes TEXT;

-- Add constraint to ensure both emergency contact fields are provided together
ALTER TABLE profiles
  ADD CONSTRAINT emergency_contact_complete_check
  CHECK (
    (emergency_contact_name IS NULL AND emergency_contact_phone IS NULL) OR
    (emergency_contact_name IS NOT NULL AND emergency_contact_phone IS NOT NULL)
  );

-- Add comments for documentation
COMMENT ON COLUMN profiles.emergency_contact_name IS 'Nome ou apelido do contato de emergência do aluno';
COMMENT ON COLUMN profiles.emergency_contact_phone IS 'Telefone do contato de emergência do aluno';
COMMENT ON COLUMN profiles.medical_notes IS 'Observações médicas relevantes sobre o aluno';
```

**Validação:**
- Os campos são opcionais (nullable)
- Se um campo do contato for preenchido, o outro também deve ser preenchido
- A constraint garante a integridade dos dados

---

## 2. Atualização de Tipos TypeScript

### 2.1 Atualizar ProfileSchema

**Arquivo:** `packages/types/src/index.ts`

**Alterações:**

1. Adicionar campos ao `ProfileSchema`:
```typescript
export const ProfileSchema = z.object({
  id: z.string().uuid(),
  company_id: z.string().uuid(),
  role: RoleSchema,
  full_name: z.string(),
  email: z.string().email(),
  phone: z.string().nullable(),
  birth_date: z.string().date().nullable(),
  avatar_url: z.string().url().nullable(),
  emergency_contact_name: z.string().nullable(), // NOVO
  emergency_contact_phone: z.string().nullable(), // NOVO
  medical_notes: z.string().nullable(), // NOVO
  created_at: z.string(),
  updated_at: z.string(),
});
```

2. Atualizar `UpdateProfileSchema` com validação:
```typescript
export const UpdateProfileSchema = z.object({
  full_name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().nullable().optional(),
  birth_date: z.string().date().nullable().optional(),
  avatar_url: z.string().url().nullable().optional(),
  emergency_contact_name: z.string().nullable().optional(), // NOVO
  emergency_contact_phone: z.string().nullable().optional(), // NOVO
  medical_notes: z.string().nullable().optional(), // NOVO
}).refine(
  (data) => {
    const hasName = data.emergency_contact_name !== undefined && 
                    data.emergency_contact_name !== null && 
                    data.emergency_contact_name.trim() !== '';
    const hasPhone = data.emergency_contact_phone !== undefined && 
                     data.emergency_contact_phone !== null && 
                     data.emergency_contact_phone.trim() !== '';
    
    // Se um campo está preenchido, o outro também deve estar
    if (hasName && !hasPhone) return false;
    if (hasPhone && !hasName) return false;
    return true;
  },
  {
    message: "Nome e telefone do contato de emergência devem ser informados juntos",
    path: ["emergency_contact_phone"], // Erro aparece no campo de telefone
  }
);
```

---

## 3. Atualização da Interface Mobile - Admin

### 3.1 Atualizar Tela de Edição de Aluno (Admin)

**Arquivo:** `apps/mobile/app/(admin)/students/[id].tsx`

**Alterações necessárias:**

1. **Adicionar estados para os novos campos:**
```typescript
const [emergencyContactName, setEmergencyContactName] = useState('');
const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
const [medicalNotes, setMedicalNotes] = useState('');
```

2. **Inicializar estados quando aluno carregar:**
```typescript
useEffect(() => {
  if (student) {
    // ... campos existentes
    setEmergencyContactName(student.emergency_contact_name || '');
    setEmergencyContactPhone(student.emergency_contact_phone || '');
    setMedicalNotes(student.medical_notes || '');
    setHasChanges(false);
  }
}, [student]);
```

3. **Atualizar tracking de mudanças:**
```typescript
useEffect(() => {
  if (student) {
    const changed =
      // ... campos existentes
      emergencyContactName !== (student.emergency_contact_name || '') ||
      emergencyContactPhone !== (student.emergency_contact_phone || '') ||
      medicalNotes !== (student.medical_notes || '');
    setHasChanges(changed);
  }
}, [emergencyContactName, emergencyContactPhone, medicalNotes, student]);
```

4. **Atualizar função handleSave:**
```typescript
const result = await updateStudent(id, {
  // ... campos existentes
  emergency_contact_name: emergencyContactName.trim() || null,
  emergency_contact_phone: emergencyContactPhone.trim() || null,
  medical_notes: medicalNotes.trim() || null,
});
```

5. **Adicionar nova seção no JSX (após o Card de Form Fields):**
```tsx
{/* Emergency Contact Section */}
<Card padding="medium" style={styles.formCard}>
  <Text style={styles.sectionTitle}>Informações de Emergência</Text>
  
  <View style={styles.formSection}>
    <Text style={styles.label}>Nome/Apelido do Contato</Text>
    <Input
      value={emergencyContactName}
      onChangeText={setEmergencyContactName}
      placeholder="Ex: Maria Silva"
      autoCapitalize="words"
    />
  </View>

  <View style={styles.formSection}>
    <Text style={styles.label}>Telefone do Contato</Text>
    <Input
      value={emergencyContactPhone}
      onChangeText={(text) => setEmergencyContactPhone(formatPhone(text))}
      placeholder="(00) 00000-0000"
      keyboardType="phone-pad"
    />
  </View>

  <View style={styles.formSection}>
    <Text style={styles.label}>Observações Médicas</Text>
    <Input
      value={medicalNotes}
      onChangeText={setMedicalNotes}
      placeholder="Informações médicas relevantes..."
      multiline
      numberOfLines={4}
      style={styles.textArea}
    />
  </View>
</Card>
```

6. **Adicionar estilos:**
```typescript
sectionTitle: {
  fontSize: 18,
  fontWeight: '600',
  color: '#111827',
  marginBottom: 16,
},
textArea: {
  minHeight: 100,
  textAlignVertical: 'top',
},
```

---

## 4. Atualização da Interface Mobile - Student

### 4.1 Verificar se existe tela de edição de perfil do aluno

**Arquivo:** `apps/mobile/app/(student)/profile/edit.tsx` (pode não existir)

**Se existir:**
- Aplicar as mesmas alterações da seção 3.1

**Se não existir:**
- Criar a tela seguindo o mesmo padrão da tela de admin
- Garantir que o aluno só possa editar seu próprio perfil

---

## 5. Validação na API

### 5.1 Atualizar Rota de Perfis

**Arquivo:** `apps/api/src/routes/profiles.ts` (se existir)

**Validação a adicionar:**
```typescript
// No handler de PATCH /profiles/:id
const { emergency_contact_name, emergency_contact_phone, medical_notes } = req.body;

// Validar que se um campo do contato for fornecido, o outro também deve ser
if (
  (emergency_contact_name && !emergency_contact_phone) ||
  (emergency_contact_phone && !emergency_contact_name)
) {
  return res.status(400).json({
    error: 'Nome e telefone do contato de emergência devem ser informados juntos',
  });
}
```

**Nota:** A validação do Zod no `UpdateProfileSchema` já deve cobrir isso, mas é bom ter validação dupla na API.

---

## 6. Atualização de Hooks

### 6.1 Verificar hooks de atualização de aluno

**Arquivos:**
- `apps/mobile/hooks/useUpdateStudent.ts`
- `apps/mobile/hooks/useStudent.ts`

**Alterações:**
- Os hooks devem funcionar automaticamente se usarem os tipos atualizados
- Verificar se há alguma transformação de dados que precise ser atualizada

---

## 7. Testes

### 7.1 Testes Manuais

**Checklist:**
- [ ] Criar migration e executar
- [ ] Verificar que campos foram adicionados ao banco
- [ ] Testar validação: salvar apenas nome (deve falhar)
- [ ] Testar validação: salvar apenas telefone (deve falhar)
- [ ] Testar: salvar ambos os campos (deve funcionar)
- [ ] Testar: salvar observações médicas sem contato (deve funcionar)
- [ ] Testar: remover contato de emergência (deve funcionar)
- [ ] Testar: editar como admin (deve funcionar)
- [ ] Testar: editar como aluno (deve funcionar)
- [ ] Testar: editar como guardian (deve funcionar)
- [ ] Verificar máscara de telefone
- [ ] Verificar exibição na tela de detalhes

### 7.2 Testes de Integração (Opcional)

Se houver testes automatizados:
- Adicionar testes para validação de campos
- Adicionar testes para permissões

---

## 8. Ordem de Implementação

### Fase 1: Backend (1-2 horas)
1. ✅ Criar migration
2. ✅ Executar migration no ambiente de desenvolvimento
3. ✅ Atualizar tipos TypeScript
4. ✅ Verificar validação na API

### Fase 2: Frontend Admin (1-2 horas)
5. ✅ Atualizar tela de edição de aluno (admin)
6. ✅ Testar funcionalidade completa

### Fase 3: Frontend Student (1 hora)
7. ✅ Verificar/criar tela de edição de perfil do aluno
8. ✅ Aplicar mesmas alterações

### Fase 4: Testes e Ajustes (1 hora)
9. ✅ Testes manuais completos
10. ✅ Ajustes finais
11. ✅ Documentação

---

## 9. Considerações de Design

### 9.1 UX/UI

- **Destaque visual:** A seção de informações de emergência deve ser claramente visível
- **Ícones:** Considerar adicionar ícone de emergência (ex: `medical-outline` do Ionicons)
- **Placeholder:** Textos de placeholder devem ser claros e úteis
- **Validação em tempo real:** Mostrar erro se apenas um campo do contato for preenchido

### 9.2 Acessibilidade

- Labels claros e descritivos
- Campos com placeholders informativos
- Mensagens de erro claras

---

## 10. Rollback Plan

Se houver problemas:

1. **Remover migration:**
```sql
ALTER TABLE profiles
  DROP COLUMN IF EXISTS emergency_contact_name,
  DROP COLUMN IF EXISTS emergency_contact_phone,
  DROP COLUMN IF EXISTS medical_notes;
```

2. **Reverter alterações de código:**
- Git revert das alterações

---

## 11. Próximos Passos Após Implementação

1. Monitorar uso da funcionalidade
2. Coletar feedback de professores e alunos
3. Considerar melhorias futuras:
   - Múltiplos contatos de emergência
   - Histórico de alterações nas observações médicas
   - Notificações quando informações são atualizadas

---

## 12. Checklist Final

- [ ] Migration criada e testada
- [ ] Tipos TypeScript atualizados
- [ ] Interface admin atualizada
- [ ] Interface student atualizada (se aplicável)
- [ ] Validação na API implementada
- [ ] Testes manuais realizados
- [ ] Documentação atualizada
- [ ] Code review realizado
- [ ] Deploy em ambiente de desenvolvimento
- [ ] Testes em ambiente de desenvolvimento
- [ ] Deploy em produção

---

## 13. Notas Técnicas

### 13.1 Máscara de Telefone

A função `formatPhone` já existe no código. Verificar se funciona corretamente para o novo campo.

### 13.2 TextArea

O componente `Input` do `@gonjiu/ui` deve suportar `multiline`. Se não suportar, considerar usar `TextInput` diretamente do React Native.

### 13.3 Validação

A validação do Zod no `UpdateProfileSchema` deve ser suficiente. A validação na API é uma camada extra de segurança.

---

**Fim da Proposta de Implementação**

