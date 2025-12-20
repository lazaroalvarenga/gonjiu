# Proposta: Experiência de Login Estilo Uber

## 🎯 Objetivo

Criar uma experiência de autenticação fluida, minimalista e progressiva, inspirada no Uber, mas adaptada ao contexto da Gonjiu (artes marciais/academia).

## 📱 Características do Login Uber

### Análise Detalhada

1. **Tela Inicial Ultra Limpa**
   - Logo grande e centralizado
   - Campo único: Email
   - Botão "Continuar" grande e destacado
   - Login social discreto (Google, Apple)
   - Sem distrações visuais

2. **Fluxo Progressivo**
   - Etapa 1: Email → Verifica existência
   - Etapa 2: Senha OU Primeiro Acesso OU Cadastro
   - Etapa 3: Nome (apenas se novo usuário)

3. **Design Minimalista**
   - Muito espaço em branco
   - Tipografia grande e clara
   - Cores neutras (preto/branco/cinza)
   - Acento de cor apenas no botão primário

4. **Animações Suaves**
   - Transições entre telas (slide horizontal)
   - Feedback visual imediato
   - Loading states elegantes

5. **Validação em Tempo Real**
   - Validação de formato de email
   - Feedback visual de validação
   - Mensagens de erro claras e concisas

---

## 🎨 Adaptação para Gonjiu - Estilo Uber (Email Apenas)

### Decisão: Email Apenas (Estilo Uber, Sem Telefone)

**Abordagem Escolhida (baseada na tela real do Uber, adaptada para email apenas):**
- ✅ **Tela inicial**: Campo único para email (estilo Uber)
- ✅ **Pergunta**: "Qual é o seu e-mail?"
- ✅ **Fluxo email**: Email → Verifica existência → Senha/Primeiro Acesso/Cadastro
- ✅ **Login social**: Google e Apple (com ícones)
- ❌ **Telefone**: Removido temporariamente devido ao custo de SMS
- ❌ **QR code**: Removido (não será implementado)

### Diferenças do Contexto

**Uber:**
- Foco em telefone (usuários móveis)
- SMS como método principal
- Cadastro mínimo (nome opcional)

**Gonjiu:**
- **Email apenas** (telefone removido devido ao custo de SMS)
- Design minimalista estilo Uber mantido
- Email obrigatório (comunicação, faturas)
- Cadastro mais completo (nome obrigatório, dados da academia)

### Vantagens da Abordagem

1. **Experiência Familiar**: Design minimalista estilo Uber
2. **Foco Claro**: Email como método único, sem confusão
3. **Custo Zero**: Sem custos de SMS
4. **Simplicidade**: Fluxo direto e objetivo
5. **Escalável**: Pode adicionar telefone no futuro quando necessário

---

## 📐 Fluxo Proposto - Estilo Uber

### Tela 1: Inicial (Estilo Uber - Email Apenas)

**Design Minimalista - Campo Email:**
```
┌─────────────────────────────────────┐
│                                     │
│                                     │
│                                     │
│          ┌─────────────┐            │
│          │             │            │
│          │  [Logo]     │            │
│          │  Gonjiu     │            │
│          │             │            │
│          └─────────────┘            │
│                                     │
│                                     │
│                                     │
│  Qual é o seu e-mail?               │
│                                     │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  │  Informar e-mail                ││
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  │        Continuar                ││
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
│  ──────────── ou ────────────       │
│                                     │
│  ┌─────────────────────────────────┐│
│  │  [G]  Continuar com o Google    ││
│  └─────────────────────────────────┘│
│                                     │
│  ┌─────────────────────────────────┐│
│  │  [🍎] Continuar com a Apple     ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
│  Ao continuar, você concorda...     │ ← Texto pequeno, rodapé
│                                     │
└─────────────────────────────────────┘
```

**Características:**
- Fundo branco puro
- Logo centralizado (topo)
- Pergunta: "Qual é o seu e-mail?" (28px, preto)
- **Campo único** para email
- Botão "Continuar" grande (56px altura, preto/indigo)
- Login social (Google, Apple) com ícones
- Termos no rodapé (texto pequeno, Slate 400)
- Auto-focus no campo ao abrir
- Validação de formato de email em tempo real

---

### Fluxo Principal: Email

**Comportamento:**
- Validação de formato em tempo real
- Verifica se email existe no sistema
- Redireciona conforme cenário:
  - Email existe + tem senha → Tela de Senha
  - Email existe + sem senha → Primeiro Acesso
  - Email não existe → Cadastro

#### Tela 2: Senha (se email existe com senha)

```
┌─────────────────────────────────────┐
│  [←]  Olá, João                      │
│                                     │
│  Digite sua senha para              │
│  joao@exemplo.com                  │
│                                     │
│  ┌─────────────────────────────────┐│
│  │ ••••••••••              [👁]    ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
│  Esqueceu a senha?                  │
│                                     │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  │        Entrar                   ││
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
```

---

## 🎨 Design System - Estilo Uber

### Cores

**Paleta Minimalista:**
- **Background**: `#FFFFFF` (Branco puro)
- **Text Primary**: `#000000` (Preto)
- **Text Secondary**: `#6B7280` (Slate 500)
- **Border**: `#E5E7EB` (Slate 200)
- **Primary**: `#6366F1` (Indigo 500) - Apenas botões
- **Success**: `#10B981` (Green 500) - Feedback positivo

**Princípio**: Menos é mais. Cores neutras, acento apenas em ações.

### Tipografia

**Hierarquia Clara:**
- **Heading**: 28px, Semibold, Preto
- **Body**: 16px, Regular, Preto
- **Body Secondary**: 14px, Regular, Slate 500
- **Caption**: 12px, Regular, Slate 400

**Espaçamento Generoso:**
- Entre elementos: 24px
- Entre seções: 48px
- Padding lateral: 24px

### Componentes

#### Botão Primário (Estilo Uber)
```typescript
<Button
  title="Continuar"
  variant="primary"
  size="large"
  fullWidth
  style={{
    height: 56,
    borderRadius: 8,
    backgroundColor: '#000000', // Preto (Uber style)
    // ou '#6366F1' para manter identidade Gonjiu
  }}
/>
```

**Características:**
- Altura: 56px (grande, fácil de tocar)
- Largura: Full width - 48px (margem lateral)
- Cor: Preto (Uber) ou Indigo (Gonjiu)
- Texto: Branco, 16px, Semibold
- Sem borda, sem sombra (flat design)

#### Input (Estilo Uber)
```typescript
<Input
  placeholder="Informar e-mail"
  value={email}
  onChange={setEmail}
  keyboardType="email-address"
  autoFocus
  autoCapitalize="none"
  style={{
    fontSize: 18,
    height: 56,
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderRadius: 0,
    paddingHorizontal: 0,
  }}
/>
```

**Características:**
- Sem borda completa (apenas linha inferior)
- Fonte grande (18px)
- Altura generosa (56px)
- Foco: linha inferior fica mais grossa e colorida

#### Password Input (com toggle de visibilidade)
```typescript
<PasswordInput
  value={password}
  onChangeText={setPassword}
  placeholder="Digite sua senha"
  showToggle
/>
```

**Características:**
- Campo de senha com toggle de visibilidade
- Validação de força da senha (opcional)
- Estilo: linha inferior, fonte grande

---

## 🔧 Implementação Técnica

### Supabase Email Auth

```typescript
// apps/mobile/hooks/useAuth.ts

// Verificar email e status
const checkEmail = async (email: string) => {
  const response = await fetch(`${API_URL}/auth/check-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return response.json();
};

// Criar senha (usuário existente sem senha)
const createPassword = async (email: string, password: string) => {
  const response = await fetch(`${API_URL}/auth/create-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return response.json();
};

// Login com email/senha
const login = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
};

// Cadastro (novo usuário)
const signup = async (email: string, password: string, fullName: string) => {
  const response = await fetch(`${API_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, fullName }),
  });
  return response.json();
};
```

### Validação de Email

```typescript
// apps/mobile/utils/emailValidator.ts

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
```

### Componente Password Input

```typescript
// packages/ui/src/PasswordInput.tsx

import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

interface PasswordInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  showToggle?: boolean;
}

export function PasswordInput({ value, onChangeText, placeholder, showToggle = true }: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={!isVisible}
        style={styles.input}
      />
      {showToggle && (
        <TouchableOpacity onPress={() => setIsVisible(!isVisible)} style={styles.toggle}>
          {isVisible ? <EyeOff size={20} /> : <Eye size={20} />}
        </TouchableOpacity>
      )}
    </View>
  );
}
          ref={(ref) => {
            if (ref) inputs.current[index] = ref;
          }}
          style={[
            styles.input,
            focusedIndex === index && styles.inputFocused,
          ]}
          value={value[index] || ''}
          onChangeText={(text) => handleChange(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          onFocus={() => setFocusedIndex(index)}
          keyboardType="number-pad"
          maxLength={1}
          selectTextOnFocus
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  input: {
    width: 48,
    height: 56,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '600',
  },
  inputFocused: {
    borderColor: '#6366F1',
    borderWidth: 2,
  },
});
```

---

## 📱 Telas Detalhadas - Estilo Uber

### Tela Inicial (Campo Email)

**Layout (baseado na tela real do Uber, adaptado para email apenas):**
- Logo centralizado (topo, 120px do topo)
- Pergunta: "Qual é o seu e-mail?" (28px, preto, 48px abaixo do logo)
- Campo email grande (56px altura, full width - 48px, fundo Slate 50, borda Slate 200)
- Placeholder: "Informar e-mail" (Slate 400)
- Botão "Continuar" (56px altura, preto/indigo, 32px abaixo do campo)
- Divisor "ou" (24px abaixo do botão)
- Botões sociais (Google, Apple) - 48px altura, fundo branco, borda Slate 200, com ícones
- Termos no rodapé (12px, Slate 400, 32px abaixo dos botões sociais)

**Animações:**
- Logo: Fade in (300ms)
- Pergunta: Fade in (300ms, delay 100ms)
- Campo: Slide up + fade in (400ms, delay 200ms)
- Botão: Slide up (400ms, delay 300ms)
- Social: Fade in (300ms, delay 400ms)

**Comportamento:**
- Auto-focus no campo ao abrir tela
- Validação de formato de email em tempo real
- Botão habilitado quando email válido
- Ao clicar "Continuar":
  - Verifica se email existe no sistema
  - Se existe + tem senha → Tela de senha
  - Se existe + sem senha → Primeiro acesso (criar senha)
  - Se não existe → Cadastro (nome) → Primeiro acesso (criar senha)

---

## 🎯 Vantagens do Estilo Uber

1. **Simplicidade**: Menos campos = menos erros
2. **Velocidade**: Fluxo rápido e direto
3. **Modernidade**: Experiência atual e familiar
4. **Mobile-First**: Otimizado para telas pequenas
5. **Acessibilidade**: Campos grandes, fácil de tocar

---

## 🔄 Comparação: Tradicional vs Uber-Like

| Aspecto | Tradicional | Uber-Like |
|---------|------------|-----------|
| **Campos iniciais** | Email + Senha | Email |
| **Validação** | Após preencher tudo | Em tempo real |
| **Feedback** | Após submit | Imediato |
| **Complexidade** | Média | Baixa |
| **Velocidade** | Média | Alta |
| **UX** | Funcional | Fluida |

---

## 📋 Checklist de Implementação

### Componentes
- [ ] Botão estilo Uber (grande, preto/indigo, full width)
- [ ] Input estilo Uber (linha inferior, fonte grande)
- [ ] Input de senha (com toggle de visibilidade)
- [ ] Validador de email em tempo real

### Telas
- [ ] Tela inicial (campo email)
- [ ] Tela senha (se email existe com senha)
- [ ] Tela primeiro acesso (criar senha)
- [ ] Tela cadastro (nome, se email não existe)
- [ ] Tela recuperação de senha (opcional)

### Integração
- [ ] Rota API `/auth/check-email` (verificar existência e status)
- [ ] Rota API `/auth/create-password` (criar senha para usuário existente)
- [ ] Rota API `/auth/signup` (criar novo usuário)
- [ ] Rota API `/auth/login` (autenticar com email/senha)
- [ ] Hook useAuth com métodos de email/senha
- [ ] Persistência de sessão

### Polimento
- [ ] Animações suaves (slide, fade)
- [ ] Loading states elegantes
- [ ] Feedback visual imediato
- [ ] Tratamento de erros claro
- [ ] Acessibilidade completa

---

## 🚀 Próximos Passos

1. **Login Social**: Implementar Google e Apple Sign-In?
2. **Recuperação de Senha**: Fluxo completo de recuperação?
3. **Implementar componentes base**: Botão, Input, Password Input
4. **Criar telas**: Seguir wireframes
5. **Testar fluxo completo**: Todos os cenários

---

**Documento criado em**: 2024
**Versão**: 1.0 - Estilo Uber
**Status**: Proposta Técnica - Aguardando Aprovação

