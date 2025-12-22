# Guia de Teste - Supabase Storage Upload

**Status:** ✅ Políticas RLS aplicadas  
**Próximo:** Testar endpoints de upload

---

## 🧪 Teste Rápido

### Pré-requisitos

1. API rodando: `pnpm dev:api` (deve estar em `http://localhost:3001`)
2. Token de autenticação válido (obtenha fazendo login)

---

## 📝 Teste 1: Upload de Avatar

### Via cURL

```bash
# 1. Faça login primeiro para obter o token
# (use o endpoint /auth/verify-otp ou pegue do AsyncStorage do app)

# 2. Faça upload de avatar
curl -X POST http://localhost:3001/upload/avatar \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "avatar=@/path/to/your/image.jpg"
```

**Resposta esperada:**
```json
{
  "success": true,
  "url": "https://...supabase.co/storage/v1/object/public/gonjiu-assets/avatars/{user_id}/{timestamp}.jpg",
  "path": "avatars/{user_id}/{timestamp}.jpg"
}
```

### Verificar se foi salvo

```bash
# Verificar se avatar_url foi atualizado no profile
curl http://localhost:3001/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

Deve retornar o profile com `avatar_url` preenchido.

---

## 📝 Teste 2: Upload de Logo (Admin)

### Via cURL

```bash
# Use token de um usuário admin
curl -X POST http://localhost:3001/upload/logo \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN" \
  -F "logo=@/path/to/your/logo.png"
```

**Resposta esperada:**
```json
{
  "success": true,
  "url": "https://...supabase.co/storage/v1/object/public/gonjiu-assets/logos/{company_id}/{timestamp}.png",
  "path": "logos/{company_id}/{timestamp}.png"
}
```

### Verificar se foi salvo

```bash
# Verificar se logo_url foi atualizado na company
curl http://localhost:3001/companies \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

Deve retornar a company com `logo_url` preenchido.

---

## 📝 Teste 3: Delete Avatar

```bash
curl -X DELETE http://localhost:3001/upload/avatar \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Resposta esperada:**
```json
{
  "success": true
}
```

Verifique se `avatar_url` foi limpo no profile.

---

## 📝 Teste 4: Delete Logo (Admin)

```bash
curl -X DELETE http://localhost:3001/upload/logo \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

**Resposta esperada:**
```json
{
  "success": true
}
```

Verifique se `logo_url` foi limpo na company.

---

## 🔍 Verificações Importantes

### 1. Verificar no Supabase Dashboard

1. Acesse **Storage** > **gonjiu-assets**
2. Verifique se os arquivos aparecem nas pastas:
   - `avatars/{user_id}/`
   - `logos/{company_id}/`

### 2. Verificar URLs Públicas

As URLs retornadas devem ser acessíveis publicamente:
```bash
# Teste acessar a URL diretamente
curl https://...supabase.co/storage/v1/object/public/gonjiu-assets/avatars/...
```

Deve retornar a imagem (não erro 403/404).

### 3. Verificar Permissões

- ✅ Usuário comum não pode fazer upload de logo
- ✅ Usuário comum não pode deletar logo
- ✅ Usuário não pode fazer upload de avatar de outro usuário
- ✅ Usuário não pode ver logos de outras empresas

---

## 🐛 Troubleshooting

### Erro: "Storage object not found"
- Verifique se o bucket `gonjiu-assets` existe
- Verifique se as políticas RLS foram aplicadas corretamente

### Erro: "new row violates row-level security policy"
- Verifique se as políticas estão corretas
- Verifique se o usuário está autenticado
- Verifique se o `company_id` na pasta corresponde ao do usuário

### Erro: "File too large"
- Limite é 5MB
- Reduza o tamanho da imagem

### Erro: "Only image files are allowed"
- Verifique se o arquivo é uma imagem (jpeg, png, webp, etc.)

### URL não funciona
- Verifique se o bucket está configurado como público
- Verifique se a política de SELECT está aplicada

---

## ✅ Checklist de Teste

- [ ] Upload de avatar funciona
- [ ] `avatar_url` é salvo no profile
- [ ] Upload de logo funciona (admin)
- [ ] `logo_url` é salvo na company
- [ ] Delete de avatar funciona
- [ ] Delete de logo funciona (admin)
- [ ] URLs são públicas e acessíveis
- [ ] Usuário comum não pode fazer upload de logo
- [ ] Usuário não pode ver logos de outras empresas
- [ ] Validação de tamanho funciona (5MB)
- [ ] Validação de tipo funciona (apenas imagens)

---

## 🎯 Próximo Passo Após Testes

Se todos os testes passarem, você pode:
1. Integrar upload no frontend mobile
2. Adicionar componentes de seleção de imagem
3. Usar `Avatar` e `CompanyLogo` com as URLs retornadas

