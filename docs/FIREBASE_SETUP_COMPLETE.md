# 🔥 Guia Completo de Configuração Firebase/FCM

**Data:** Janeiro 2025  
**Status:** 📋 Setup Necessário para Produção

---

## 🎯 Visão Geral

O projeto usa **Expo Push Notifications**, que gerencia FCM (Firebase Cloud Messaging) automaticamente. Porém, para **produção** (especialmente Android), você ainda precisa configurar o Firebase.

---

## ⚠️ Importante

- ✅ **Desenvolvimento:** Funciona sem configuração do Firebase (Expo usa tokens de teste)
- ⚠️ **Produção Android:** **NECESSÁRIO** configurar Firebase e `google-services.json`
- ⚠️ **Produção iOS:** **NECESSÁRIO** configurar APNs e certificados

---

## 📱 Setup para Android

### 1. Criar Projeto Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em **"Adicionar projeto"**
3. Nome do projeto: `gonjiu-mobile` (ou outro nome)
4. Desative Google Analytics (ou mantenha, opcional)
5. Clique em **"Criar projeto"**

### 2. Adicionar App Android

1. No projeto Firebase, clique no ícone **Android** (`</>`)
2. Preencha:
   - **Nome do pacote Android:** `com.gonjiu.mobile` (deve corresponder ao `package` no `app.json`)
   - **Apelido do app:** `Gonjiu Mobile` (opcional)
   - **Certificado de depuração SHA-1:** Opcional (para desenvolvimento)
3. Clique em **"Registrar app"**

### 3. Baixar `google-services.json`

1. Firebase vai gerar um arquivo `google-services.json`
2. **Baixe o arquivo**
3. Coloque em: `apps/mobile/google-services.json`

```bash
# Estrutura esperada:
apps/mobile/
├── google-services.json  # ← Arquivo baixado do Firebase
├── app.json
└── ...
```

### 4. Configurar Expo para Android

Atualize `apps/mobile/app.json`:

```json
{
  "expo": {
    "android": {
      "package": "com.gonjiu.mobile",
      "googleServicesFile": "./google-services.json"
    }
  }
}
```

✅ **Já está configurado!** O `app.json` já tem essa configuração.

### 5. Adicionar ao .gitignore

⚠️ **Importante:** O `google-services.json` pode conter informações sensíveis. Adicione ao `.gitignore`:

```bash
# apps/mobile/.gitignore
google-services.json
```

Ou mantenha uma versão pública se não houver segredos (geralmente está OK para Android).

---

## 🍎 Setup para iOS

### 1. Criar App iOS no Firebase

1. No mesmo projeto Firebase, clique no ícone **iOS** (`</>`)
2. Preencha:
   - **ID do pacote iOS:** `com.gonjiu.mobile` (deve corresponder ao `bundleIdentifier` no `app.json`)
   - **Apelido do app:** `Gonjiu Mobile` (opcional)
   - **ID da App Store:** Deixar em branco (preencher depois)
3. Clique em **"Registrar app"**

### 2. Baixar `GoogleService-Info.plist`

1. Firebase vai gerar um arquivo `GoogleService-Info.plist`
2. **Baixe o arquivo**
3. Coloque em: `apps/mobile/GoogleService-Info.plist`

### 3. Configurar Expo para iOS

Expo usa o arquivo automaticamente quando está na raiz do projeto. Não precisa configurar no `app.json`.

### 4. Configurar APNs (Apple Push Notification Service)

⚠️ **IMPORTANTE:** Você precisa de um **Apple Developer Program** ativo (US$ 99/ano) para configurar APNs e fazer builds iOS.

#### Pré-requisito: Apple Developer Program

1. **Se ainda não tem:**
   - Acesse [Apple Developer](https://developer.apple.com/programs/)
   - Faça a compra (pode levar até 48h para processar)
   - Aguarde email de confirmação da Apple

2. **Quando a conta estiver ativa:**
   - Execute: `eas credentials -p ios`
   - O Expo vai autenticar e configurar automaticamente

#### Opção A: Usar Expo Managed Workflow (Mais Fácil) ⭐ Recomendado

1. **Após ter Apple Developer Program ativo:**
   ```bash
   cd apps/mobile
   eas credentials -p ios
   ```
   - Escolha: **Push Notifications: Set up a new key**
   - O Expo vai gerar e configurar tudo automaticamente

2. **Ou configure no [Expo Dashboard](https://expo.dev):**
   - Vá em seu projeto → **Credentials**
   - Configure **Push Notifications**
   - Expo vai gerar certificados automaticamente

#### Opção B: Configurar Manualmente

1. Acesse [Apple Developer Console](https://developer.apple.com/account/)
2. Crie um **Key** para APNs:
   - Vá em **Keys** → **+** (criar novo)
   - Marque **Apple Push Notifications service (APNs)**
   - Baixe o arquivo `.p8`
3. No Firebase:
   - Vá em **Configurações do projeto** → **Cloud Messaging**
   - Em **Apple app configuration**, faça upload do arquivo `.p8`
   - Informe o **Key ID** e **Team ID**

### 5. Adicionar ao .gitignore

```bash
# apps/mobile/.gitignore
GoogleService-Info.plist
```

---

## 🔧 Configuração no Expo

### 1. Instalar Plugin (Já Instalado)

O plugin `expo-notifications` já está configurado no `app.json`:

```json
{
  "expo": {
    "plugins": [
      "expo-router",
      [
        "expo-notifications",
        {
          "icon": "./assets/icon.png",
          "color": "#6366f1",
          "sounds": ["default"]
        }
      ]
    ]
  }
}
```

✅ **Já está configurado!**

### 2. EAS Build (Produção)

Para builds de produção, você precisa configurar credenciais no Expo:

```bash
# Instalar EAS CLI
npm install -g eas-cli

# Login
eas login

# Configurar projeto
cd apps/mobile
eas build:configure

# Build para Android
eas build --platform android

# Build para iOS
eas build --platform ios
```

O EAS vai automaticamente:
- ✅ Usar o `google-services.json` para Android
- ✅ Usar o `GoogleService-Info.plist` para iOS
- ✅ Configurar certificados APNs para iOS

---

## 🧪 Testar Notificações

### 1. Desenvolvimento (Expo Go)

```bash
cd apps/mobile
pnpm dev

# Escaneie QR code com Expo Go app
# Notificações funcionam via Expo Push Notifications API
```

### 2. Produção (Build EAS)

```bash
# 1. Fazer build
eas build --platform android
# ou
eas build --platform ios

# 2. Instalar no dispositivo
# 3. Testar push notifications
```

### 3. Teste Manual

```bash
# Registrar token via app
# Depois, enviar push via API:

curl -X POST http://localhost:3001/notifications/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "type": "test",
    "userId": "USER_ID",
    "title": "Teste",
    "body": "Mensagem de teste",
    "data": {}
  }'
```

---

## 📋 Checklist de Setup

### Android
- [ ] Criar projeto Firebase
- [ ] Adicionar app Android no Firebase
- [ ] Baixar `google-services.json`
- [ ] Colocar arquivo em `apps/mobile/google-services.json`
- [ ] Verificar `app.json` tem `googleServicesFile` (já tem ✅)
- [ ] Testar push notifications em desenvolvimento
- [ ] Fazer build EAS e testar em produção

### iOS
- [ ] **Ter Apple Developer Program ativo** (US$ 99/ano) ⚠️ Obrigatório
- [ ] Aguardar ativação da conta (pode levar até 48h após compra)
- [ ] Adicionar app iOS no Firebase
- [ ] Baixar `GoogleService-Info.plist`
- [ ] Colocar arquivo em `apps/mobile/GoogleService-Info.plist`
- [ ] Executar `eas credentials -p ios` (após conta ativa)
- [ ] Configurar APNs (via Expo ou manualmente)
- [ ] Testar push notifications em desenvolvimento
- [ ] Fazer build EAS e testar em produção

---

## 🔒 Segurança

### Arquivos Sensíveis

- ⚠️ `google-services.json` - Geralmente OK para commit (Android)
- ⚠️ `GoogleService-Info.plist` - Geralmente OK para commit (iOS)
- 🔒 Certificados APNs (`.p8`) - **NUNCA** commitar

### Boas Práticas

1. **Desenvolvimento:**
   - Use Expo Go (não precisa Firebase)
   - Tokens de teste funcionam

2. **Produção:**
   - Use EAS Build
   - Configure credenciais no Expo Dashboard
   - Nunca commite certificados `.p8`

---

## 🐛 Troubleshooting

### Android: Notificações não funcionam

1. Verificar se `google-services.json` está no lugar certo
2. Verificar se `app.json` tem `googleServicesFile`
3. Fazer rebuild do app (não funciona com hot reload)
4. Verificar logs do Firebase Console

### iOS: Notificações não funcionam

1. Verificar se `GoogleService-Info.plist` está no lugar certo
2. Verificar se APNs está configurado no Firebase
3. Verificar certificados no Expo Dashboard
4. Fazer rebuild do app

### iOS: "You have no team associated with your Apple account"

**Causa:** Conta Apple sem Apple Developer Program ativo.

**Solução:**
1. Comprar/ativar Apple Developer Program (US$ 99/ano)
2. Aguardar processamento (até 48h)
3. Quando receber email de confirmação, executar novamente:
   ```bash
   eas credentials -p ios
   ```

**Enquanto espera:**
- Continue desenvolvendo/testando no Android (push já funciona)
- Teste UI/fluxos no iOS Simulator (sem push real)

### Tokens não são gerados

1. Verificar permissões do app
2. Verificar se `expo-notifications` está instalado
3. Verificar logs do app

---

## 📚 Recursos

- [Expo Notifications Docs](https://docs.expo.dev/versions/latest/sdk/notifications/)
- [Firebase Console](https://console.firebase.google.com/)
- [Expo Push Notifications API](https://docs.expo.dev/push-notifications/sending-notifications/)
- [EAS Build Docs](https://docs.expo.dev/build/introduction/)

---

## 🎯 Próximos Passos

1. ✅ Criar projeto Firebase
2. ✅ Baixar arquivos de configuração
3. ✅ Colocar arquivos no projeto
4. ⏳ Testar em desenvolvimento
5. ⏳ Configurar EAS Build
6. ⏳ Testar em produção

---

**Última atualização:** Janeiro 2025

