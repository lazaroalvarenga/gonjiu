# Configuração do Supabase Storage

**Data:** Janeiro 2025  
**Status:** 📋 Setup Necessário

---

## 🎯 Objetivo

Configurar Supabase Storage para armazenar imagens de avatar (profiles) e logos (companies).

---

## 📦 Bucket: `gonjiu-assets`

### Configuração do Bucket

**Nome:** `gonjiu-assets`  
**Público:** ✅ Sim (para URLs públicas)  
**Limite de tamanho:** 5MB por arquivo  
**Tipos permitidos:** `image/*` (jpeg, png, webp, etc.)

### Estrutura de Pastas

```
gonjiu-assets/
├── avatars/
│   └── {user_id}/
│       └── {timestamp}.{ext}
└── logos/
    └── {company_id}/
        └── {timestamp}.{ext}
```

---

## 🔧 Como Configurar

### Opção 1: Via Supabase Dashboard (Recomendado)

1. Acesse o Supabase Dashboard
2. Vá em **Storage** no menu lateral
3. Clique em **New bucket**
4. Configure:
   - **Name:** `gonjiu-assets`
   - **Public bucket:** ✅ Sim
   - **File size limit:** 5MB
   - **Allowed MIME types:** `image/*`
5. Clique em **Create bucket**

### Opção 2: Via Supabase CLI

```bash
supabase storage create gonjiu-assets --public
```

---

## 🔐 Row Level Security (RLS) Policies

Após criar o bucket, configure as políticas de segurança:

### 1. Upload de Avatar (Usuários autenticados)

**Política:** Usuários podem fazer upload de seus próprios avatares

```sql
CREATE POLICY "Users can upload their own avatars"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'gonjiu-assets' AND
  (storage.foldername(name))[1] = 'avatars' AND
  (storage.foldername(name))[2] = auth.uid()::text
);
```

### 2. Visualização de Avatares

**Política:** Usuários autenticados podem ver todos os avatares

```sql
CREATE POLICY "Users can view avatars"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'gonjiu-assets' AND (storage.foldername(name))[1] = 'avatars');
```

### 3. Deletar Avatar Próprio

**Política:** Usuários podem deletar seus próprios avatares

```sql
CREATE POLICY "Users can delete their own avatars"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'gonjiu-assets' AND
  (storage.foldername(name))[1] = 'avatars' AND
  (storage.foldername(name))[2] = auth.uid()::text
);
```

### 4. Upload de Logo (Apenas Admins)

**Política:** Apenas admins podem fazer upload de logos da sua empresa

```sql
CREATE POLICY "Admins can upload company logos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'gonjiu-assets' AND
  (storage.foldername(name))[1] = 'logos' AND
  (storage.foldername(name))[2] = (
    SELECT company_id::text FROM profiles WHERE id = auth.uid()
  ) AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);
```

**Nota:** Garante que admins só possam fazer upload de logos para a pasta da sua própria empresa.

### 5. Visualização de Logos

**Política:** Usuários autenticados podem ver apenas logos da sua empresa

```sql
CREATE POLICY "Users can view logos from their company"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'gonjiu-assets' AND
  (storage.foldername(name))[1] = 'logos' AND
  (storage.foldername(name))[2] = (
    SELECT company_id::text FROM profiles WHERE id = auth.uid()
  )
);
```

**Nota:** A estrutura de pastas é `logos/{company_id}/{timestamp}.{ext}`, então verificamos se o `company_id` na pasta corresponde ao `company_id` do usuário autenticado.

### 6. Deletar Logo (Apenas Admins)

**Política:** Apenas admins podem deletar logos da sua empresa

```sql
CREATE POLICY "Admins can delete company logos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'gonjiu-assets' AND
  (storage.foldername(name))[1] = 'logos' AND
  (storage.foldername(name))[2] = (
    SELECT company_id::text FROM profiles WHERE id = auth.uid()
  ) AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);
```

**Nota:** Garante que admins só possam deletar logos da pasta da sua própria empresa.

---

## 🔌 API Endpoints

### POST `/upload/avatar`
Upload de avatar do usuário autenticado.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: `{ avatar: File }`
- Headers: `Authorization: Bearer {token}`

**Response:**
```json
{
  "success": true,
  "url": "https://...supabase.co/storage/v1/object/public/gonjiu-assets/avatars/...",
  "path": "avatars/{user_id}/{timestamp}.{ext}"
}
```

### POST `/upload/logo`
Upload de logo da empresa (admin only).

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: `{ logo: File }`
- Headers: `Authorization: Bearer {token}` (admin)

**Response:**
```json
{
  "success": true,
  "url": "https://...supabase.co/storage/v1/object/public/gonjiu-assets/logos/...",
  "path": "logos/{company_id}/{timestamp}.{ext}"
}
```

### DELETE `/upload/avatar`
Remove avatar do usuário autenticado.

**Request:**
- Method: `DELETE`
- Headers: `Authorization: Bearer {token}`

**Response:**
```json
{
  "success": true
}
```

### DELETE `/upload/logo`
Remove logo da empresa (admin only).

**Request:**
- Method: `DELETE`
- Headers: `Authorization: Bearer {token}` (admin)

**Response:**
```json
{
  "success": true
}
```

---

## 📱 Uso no Frontend

### Exemplo: Upload de Avatar

```typescript
const formData = new FormData();
formData.append('avatar', {
  uri: imageUri,
  type: 'image/jpeg',
  name: 'avatar.jpg',
} as any);

const response = await fetch(`${API_URL}/upload/avatar`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${accessToken}`,
  },
  body: formData,
});

const data = await response.json();
// data.url contém a URL pública da imagem
```

### Exemplo: Upload de Logo

```typescript
const formData = new FormData();
formData.append('logo', {
  uri: imageUri,
  type: 'image/png',
  name: 'logo.png',
} as any);

const response = await fetch(`${API_URL}/upload/logo`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${accessToken}`,
  },
  body: formData,
});

const data = await response.json();
// data.url contém a URL pública da imagem
```

---

## ✅ Checklist de Setup

- [ ] Criar bucket `gonjiu-assets` no Supabase
- [ ] Configurar bucket como público
- [ ] Configurar limite de 5MB
- [ ] Configurar MIME types permitidos (`image/*`)
- [ ] Aplicar políticas RLS (6 políticas acima)
- [ ] Instalar `multer` e `@types/multer` na API
- [ ] Testar upload de avatar
- [ ] Testar upload de logo
- [ ] Testar delete de avatar
- [ ] Testar delete de logo

---

## 🔗 Referências

- [Supabase Storage Docs](https://supabase.com/docs/guides/storage)
- [Supabase Storage RLS](https://supabase.com/docs/guides/storage/security/access-control)
- [Multer Documentation](https://github.com/expressjs/multer)

