# Implementação de Campos de Imagem (Avatar/Logo)

**Data:** Janeiro 2025  
**Status:** ✅ Implementado

---

## 📋 Resumo das Mudanças

Adicionado suporte para imagens de avatar (profiles) e logo (companies) em todo o sistema.

---

## 🗄️ Banco de Dados

### Migration: `20240101000007_add_image_fields.sql`

**Campos Adicionados:**
- `profiles.avatar_url` (TEXT, nullable) - URL da imagem de avatar do usuário
- `companies.logo_url` (TEXT, nullable) - URL da imagem do logo da empresa

**Características:**
- Ambos os campos são opcionais (nullable)
- Armazenam URLs (não armazenam imagens diretamente)
- Compatível com qualquer serviço de storage (Supabase Storage, S3, Cloudinary, etc.)

---

## 📦 Types (Zod Schemas)

### Atualizações em `packages/types/src/index.ts`

#### CompanySchema
```typescript
export const CompanySchema = z.object({
  // ... campos existentes
  logo_url: z.string().url().nullable(),
});
```

#### UpdateCompanySchema (NOVO)
```typescript
export const UpdateCompanySchema = z.object({
  name: z.string().min(1).optional(),
  pix_key: z.string().nullable().optional(),
  logo_url: z.string().url().nullable().optional(),
});
```

#### ProfileSchema
```typescript
export const ProfileSchema = z.object({
  // ... campos existentes
  avatar_url: z.string().url().nullable(),
});
```

#### CreateProfileSchema
```typescript
export const CreateProfileSchema = z.object({
  // ... campos existentes
  avatar_url: z.string().url().optional(),
});
```

#### UpdateProfileSchema (NOVO)
```typescript
export const UpdateProfileSchema = z.object({
  full_name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().nullable().optional(),
  birth_date: z.string().date().nullable().optional(),
  avatar_url: z.string().url().nullable().optional(),
});
```

---

## 🔌 API Routes

### Companies API (`apps/api/src/routes/companies.ts`)

#### PATCH `/companies`
- ✅ Aceita `logo_url` no body
- ✅ Valida formato de URL
- ✅ Permite `null` para remover logo
- ✅ Apenas admins podem atualizar

**Exemplo de Request:**
```json
{
  "name": "Academia Gonjiu",
  "logo_url": "https://storage.example.com/logos/company-logo.png"
}
```

### Profiles API (`apps/api/src/routes/profiles.ts`)

#### POST `/profiles`
- ✅ Aceita `avatar_url` no body (opcional)
- ✅ Valida formato de URL se fornecido

**Exemplo de Request:**
```json
{
  "full_name": "João Silva",
  "email": "joao@example.com",
  "avatar_url": "https://storage.example.com/avatars/user-123.png"
}
```

#### PATCH `/profiles/:id`
- ✅ Aceita `avatar_url` no body
- ✅ Valida formato de URL
- ✅ Permite `null` para remover avatar
- ✅ Apenas admins podem atualizar

**Exemplo de Request:**
```json
{
  "full_name": "João Silva",
  "avatar_url": "https://storage.example.com/avatars/user-123.png"
}
```

---

## 🎨 Frontend - Componentes UI

### Avatar Component
O componente `Avatar` já está preparado para usar `avatar_url`:

```tsx
<Avatar
  src={profile.avatar_url}  // URL da imagem
  name={profile.full_name}  // Fallback para iniciais
  size="medium"
/>
```

### CompanyLogo Component
O componente `CompanyLogo` já está preparado para usar `logo_url`:

```tsx
<CompanyLogo
  src={company.logo_url}  // URL da imagem
  companyName={company.name}  // Fallback para iniciais
  size="small"
/>
```

### Header Component
O componente `Header` pode usar ambos:

```tsx
<Header
  showLogo
  logoProps={{
    src: company.logo_url,
    companyName: company.name
  }}
  showAvatar
  avatarProps={{
    src: user.avatar_url,
    name: user.full_name
  }}
  title="Hello, Adom!"
/>
```

---

## 📝 Upload de Imagens - Supabase Storage

### ✅ Implementado

**Endpoints criados:**
- ✅ `POST /upload/avatar` - Upload de avatar do usuário
- ✅ `POST /upload/logo` - Upload de logo da empresa (admin)
- ✅ `DELETE /upload/avatar` - Remove avatar do usuário
- ✅ `DELETE /upload/logo` - Remove logo da empresa (admin)

**Características:**
- ✅ Upload direto para Supabase Storage
- ✅ Validação de tipo de arquivo (apenas imagens)
- ✅ Limite de tamanho (5MB)
- ✅ Atualização automática do campo `avatar_url`/`logo_url`
- ✅ Geração de URLs públicas
- ✅ Limpeza automática ao deletar

**Veja:** [docs/SUPABASE_STORAGE_SETUP.md](./SUPABASE_STORAGE_SETUP.md) para configuração completa.

---

## ✅ Checklist de Implementação

- [x] Migration criada (`20240101000007_add_image_fields.sql`)
- [x] Schemas Zod atualizados (CompanySchema, ProfileSchema)
- [x] Schemas de Update criados (UpdateCompanySchema, UpdateProfileSchema)
- [x] API Companies atualizada (PATCH `/companies`)
- [x] API Profiles atualizada (POST e PATCH `/profiles`)
- [x] Validação de URL implementada
- [x] Componentes UI prontos (Avatar, CompanyLogo, Header)
- [ ] Upload de imagens (futuro)
- [ ] Regenerar tipos Supabase (quando necessário)

---

## 🔄 Como Aplicar as Mudanças

### 1. Aplicar Migration
```bash
cd supabase
supabase db reset  # ou aplicar migration específica
```

### 2. Atualizar Tipos (Opcional)
```bash
supabase gen types typescript --local > ../packages/supabase/src/database.types.ts
```

### 3. Testar API
```bash
# Atualizar company logo
curl -X PATCH http://localhost:3001/companies \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"logo_url": "https://example.com/logo.png"}'

# Atualizar profile avatar
curl -X PATCH http://localhost:3001/profiles/USER_ID \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"avatar_url": "https://example.com/avatar.png"}'
```

---

## 📚 Referências

- [Supabase Storage Docs](https://supabase.com/docs/guides/storage)
- [React Native Image Picker](https://github.com/react-native-image-picker/react-native-image-picker)
- [Expo ImagePicker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)

