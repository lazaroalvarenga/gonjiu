# ⚡ Firebase Setup - Quick Start

**Para desenvolvimento:** Não precisa configurar Firebase! Expo gerencia FCM automaticamente.

**Para produção:** Siga os passos abaixo.

---

## 🚀 Setup Rápido (5 minutos)

### 1. Criar Projeto Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em **"Adicionar projeto"**
3. Nome: `gonjiu-mobile`
4. Crie o projeto

### 2. Android (2 minutos)

1. No Firebase, clique no ícone **Android** (`</>`)
2. Package name: `com.gonjiu.mobile`
3. Baixe `google-services.json`
4. Coloque em: `apps/mobile/google-services.json`

✅ **Pronto!** O `app.json` já está configurado.

### 3. iOS (3 minutos)

1. No Firebase, clique no ícone **iOS** (`</>`)
2. Bundle ID: `com.gonjiu.mobile`
3. Baixe `GoogleService-Info.plist`
4. Coloque em: `apps/mobile/GoogleService-Info.plist`

### 4. APNs (iOS - Opcional para desenvolvimento)

- **Desenvolvimento:** Funciona sem configurar APNs (Expo gerencia)
- **Produção:** Configure no [Expo Dashboard](https://expo.dev) → Credentials → Push Notifications

---

## ✅ Checklist

- [ ] Projeto Firebase criado
- [ ] `google-services.json` baixado e colocado em `apps/mobile/`
- [ ] `GoogleService-Info.plist` baixado e colocado em `apps/mobile/`
- [ ] Testar notificações em desenvolvimento
- [ ] (Produção) Configurar EAS Build

---

## 📚 Documentação Completa

Veja [FIREBASE_SETUP_COMPLETE.md](./FIREBASE_SETUP_COMPLETE.md) para guia detalhado.

---

**Última atualização:** Janeiro 2025

