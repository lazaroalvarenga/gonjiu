# Próximos Passos - Supabase Storage

**Status:** ✅ Bucket criado e migration aplicada  
**Próximo:** Configurar políticas RLS e testar upload

---

## ✅ Checklist - O que já foi feito

- [x] Bucket `gonjiu-assets` criado no Supabase
- [x] Migration `20240101000007_add_image_fields.sql` aplicada (campos `avatar_url` e `logo_url`)
- [x] Endpoints de upload criados na API
- [x] Dependências instaladas (`multer`, `@types/multer`)

---

## 🔐 Passo 1: Aplicar Políticas RLS no Storage

As políticas precisam ser criadas manualmente no Supabase Dashboard ou via SQL.

### Opção A: Via Supabase Dashboard (Recomendado)

1. Acesse **Storage** > **Policies** no Supabase Dashboard
2. Selecione o bucket `gonjiu-assets`
3. Para cada política abaixo, clique em **New Policy** e configure:

#### Política 1: Upload de Avatar
- **Policy name:** `Users can upload their own avatars`
- **Allowed operation:** INSERT
- **Target roles:** `authenticated`
- **Policy definition:**
```sql
bucket_id = 'gonjiu-assets' AND
(storage.foldername(name))[1] = 'avatars' AND
(storage.foldername(name))[2] = auth.uid()::text
```

#### Política 2: Visualizar Avatares
- **Policy name:** `Users can view avatars`
- **Allowed operation:** SELECT
- **Target roles:** `authenticated`
- **Policy definition:**
```sql
bucket_id = 'gonjiu-assets' AND (storage.foldername(name))[1] = 'avatars'
```

#### Política 3: Deletar Avatar Próprio
- **Policy name:** `Users can delete their own avatars`
- **Allowed operation:** DELETE
- **Target roles:** `authenticated`
- **Policy definition:**
```sql
bucket_id = 'gonjiu-assets' AND
(storage.foldername(name))[1] = 'avatars' AND
(storage.foldername(name))[2] = auth.uid()::text
```

#### Política 4: Upload de Logo (Admin)
- **Policy name:** `Admins can upload company logos`
- **Allowed operation:** INSERT
- **Target roles:** `authenticated`
- **Policy definition:**
```sql
bucket_id = 'gonjiu-assets' AND
(storage.foldername(name))[1] = 'logos' AND
(storage.foldername(name))[2] = (
  SELECT company_id::text FROM profiles WHERE id = auth.uid()
) AND
EXISTS (
  SELECT 1 FROM profiles
  WHERE id = auth.uid() AND role = 'admin'
)
```

#### Política 5: Visualizar Logo da Empresa
- **Policy name:** `Users can view logos from their company`
- **Allowed operation:** SELECT
- **Target roles:** `authenticated`
- **Policy definition:**
```sql
bucket_id = 'gonjiu-assets' AND
(storage.foldername(name))[1] = 'logos' AND
(storage.foldername(name))[2] = (
  SELECT company_id::text FROM profiles WHERE id = auth.uid()
)
```

#### Política 6: Deletar Logo (Admin)
- **Policy name:** `Admins can delete company logos`
- **Allowed operation:** DELETE
- **Target roles:** `authenticated`
- **Policy definition:**
```sql
bucket_id = 'gonjiu-assets' AND
(storage.foldername(name))[1] = 'logos' AND
(storage.foldername(name))[2] = (
  SELECT company_id::text FROM profiles WHERE id = auth.uid()
) AND
EXISTS (
  SELECT 1 FROM profiles
  WHERE id = auth.uid() AND role = 'admin'
)
```

### Opção B: Via SQL Editor

Execute todas as políticas de uma vez no SQL Editor do Supabase:

```sql
-- 1. Upload de Avatar
CREATE POLICY "Users can upload their own avatars"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'gonjiu-assets' AND
  (storage.foldername(name))[1] = 'avatars' AND
  (storage.foldername(name))[2] = auth.uid()::text
);

-- 2. Visualizar Avatares
CREATE POLICY "Users can view avatars"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'gonjiu-assets' AND (storage.foldername(name))[1] = 'avatars');

-- 3. Deletar Avatar Próprio
CREATE POLICY "Users can delete their own avatars"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'gonjiu-assets' AND
  (storage.foldername(name))[1] = 'avatars' AND
  (storage.foldername(name))[2] = auth.uid()::text
);

-- 4. Upload de Logo (Admin)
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

-- 5. Visualizar Logo da Empresa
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

-- 6. Deletar Logo (Admin)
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

---

## 🧪 Passo 2: Testar Endpoints de Upload

### Teste 1: Upload de Avatar

```bash
# Usando curl
curl -X POST http://localhost:3001/upload/avatar \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "avatar=@/path/to/image.jpg"
```

**Resposta esperada:**
```json
{
  "success": true,
  "url": "https://...supabase.co/storage/v1/object/public/gonjiu-assets/avatars/...",
  "path": "avatars/{user_id}/{timestamp}.jpg"
}
```

### Teste 2: Upload de Logo (Admin)

```bash
curl -X POST http://localhost:3001/upload/logo \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN" \
  -F "logo=@/path/to/logo.png"
```

### Testo 3: Verificar se URL foi salva

```bash
# Verificar profile
curl http://localhost:3001/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Verificar company
curl http://localhost:3001/companies \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

Ambos devem retornar `avatar_url` ou `logo_url` com a URL do Supabase Storage.

---

## 📱 Passo 3: Integrar no Frontend (Opcional - Próxima Fase)

Para permitir upload de imagens no mobile, você precisará:

### 3.1 Instalar Image Picker

```bash
cd apps/mobile
pnpm add expo-image-picker
```

### 3.2 Criar Hook de Upload

Criar `apps/mobile/hooks/useUploadImage.tsx`:

```typescript
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';

export function useUploadImage() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickImage = async (type: 'avatar' | 'logo') => {
    // Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setError('Permissão para acessar galeria negada');
      return null;
    }

    // Pick image
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1], // Square for avatar/logo
      quality: 0.8,
    });

    if (result.canceled) {
      return null;
    }

    return result.assets[0];
  };

  const uploadImage = async (type: 'avatar' | 'logo', imageUri: string) => {
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append(type, {
        uri: imageUri,
        type: 'image/jpeg',
        name: `${type}.jpg`,
      } as any);

      const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
      const sessionData = await AsyncStorage.getItem('@gonjiu:session');
      if (!sessionData) {
        throw new Error('Sessão não encontrada');
      }
      const session = JSON.parse(sessionData);
      const accessToken = session.accessToken;

      const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${API_URL}/upload/${type}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao fazer upload');
      }

      const data = await response.json();
      return data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao fazer upload');
      return null;
    } finally {
      setUploading(false);
    }
  };

  return {
    pickImage,
    uploadImage,
    uploading,
    error,
  };
}
```

### 3.3 Usar nos Componentes

```tsx
// Exemplo: Tela de perfil com upload de avatar
const { pickImage, uploadImage, uploading } = useUploadImage();

const handleUploadAvatar = async () => {
  const image = await pickImage('avatar');
  if (image) {
    const url = await uploadImage('avatar', image.uri);
    if (url) {
      // Avatar atualizado! Componente Avatar vai mostrar automaticamente
      await refetchProfile();
    }
  }
};
```

---

## ✅ Checklist Final

- [x] Aplicar 6 políticas RLS no Supabase Storage ✅
- [x] Instalar `expo-image-picker` no mobile ✅
- [x] Criar hook `useUploadImage` ✅
- [x] Integrar upload em telas de perfil/empresa ✅
- [x] Adicionar avatar no Header (dashboard e home) ✅
- [x] Criar telas de edição de perfil (admin e student) ✅
- [ ] Testar upload de avatar via API
- [ ] Testar upload de logo via API (admin)
- [ ] Verificar se URLs são salvas no banco
- [ ] Testar delete de avatar
- [ ] Testar delete de logo (admin)

**Veja:** 
- [docs/STORAGE_TESTING_GUIDE.md](./STORAGE_TESTING_GUIDE.md) - Guia completo de testes
- [docs/STORAGE_INTEGRATION_COMPLETE.md](./STORAGE_INTEGRATION_COMPLETE.md) - Documentação da integração completa

---

## 🎯 Prioridade

**Agora (Crítico):**
1. ✅ Aplicar políticas RLS
2. ✅ Testar endpoints de upload

**Depois (Opcional):**
3. Integrar upload no frontend mobile
4. Adicionar preview de imagem antes de upload
5. Adicionar loading states e feedback visual

---

**Próximo passo imediato:** Aplicar as 6 políticas RLS no Supabase Storage (via Dashboard ou SQL Editor).

