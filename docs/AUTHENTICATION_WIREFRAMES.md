# Wireframes Detalhados - Fluxo de Autenticação

## 📱 Tela 1: Splash/Onboarding

```
┌─────────────────────────────────────┐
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
│     Sua jornada nas artes           │
│     marciais começa aqui            │
│                                     │
│                                     │
│                                     │
│                                     │
│  ┌───────────────────────────────┐ │
│  │                               │ │
│  │        Começar                │ │
│  │                               │ │
│  └───────────────────────────────┘ │
│                                     │
│                                     │
│     Já tem conta? Entrar            │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

**Elementos:**
- Logo centralizado (200x200px)
- Tagline abaixo do logo (18px, Slate 600)
- Botão primário grande (48px altura, full width - 24px margin)
- Link secundário abaixo (14px, Slate 500, underline)

---

## 📱 Tela 2a: Login - Etapa 1 (Email)

```
┌─────────────────────────────────────┐
│  [←]  [Logo] Gonjiu      Entrar      │
│                                     │
│                                     │
│  Digite seu email                   │
│                                     │
│  Email                              │
│  ┌─────────────────────────────────┐│
│  │ seu@email.com                   ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
│                                     │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  │        Continuar                ││
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
│  ──────────── ou ────────────       │
│                                     │
│                                     │
│  ┌──────────────┐  ┌──────────────┐│
│  │              │  │              ││
│  │    Google    │  │    Apple     ││
│  │              │  │              ││
│  └──────────────┘  └──────────────┘│
│                                     │
│                                     │
│  Não tem conta? Criar conta         │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

## 📱 Tela 2b: Login - Etapa 2 (Senha - Email existe com senha)

```
┌─────────────────────────────────────┐
│  [←]  Olá, João                      │
│                                     │
│  Digite sua senha para              │
│  joao@exemplo.com                  │
│                                     │
│  Senha                              │
│  ┌─────────────────────────────────┐│
│  │ ••••••••••              [👁]    ││
│  └─────────────────────────────────┘│
│                                     │
│  ☑ Lembrar-me                       │
│                                     │
│  Esqueceu a senha?                  │
│                                     │
│                                     │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  │          Entrar                 ││
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
│  Não sou eu                         │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

## 📱 Tela 2c: Primeiro Acesso (Email existe sem senha)

```
┌─────────────────────────────────────┐
│  [←]  Bem-vindo!                    │
│                                     │
│  Parece que é seu primeiro          │
│  acesso. Crie uma senha para        │
│  joao@exemplo.com                   │
│                                     │
│  Senha                              │
│  ┌─────────────────────────────────┐│
│  │ ••••••••••              [👁]    ││
│  └─────────────────────────────────┘│
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  Forte                              │
│                                     │
│  Confirmar senha                     │
│  ┌─────────────────────────────────┐│
│  │ ••••••••••              [👁]    ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  │   Criar senha e entrar          ││
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
│  Não sou eu                         │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

## 📱 Tela 2d: Email Não Encontrado

```
┌─────────────────────────────────────┐
│  [←]  Email não encontrado          │
│                                     │
│          ┌───────────┐              │
│          │    📧     │              │
│          └───────────┘              │
│                                     │
│  Não encontramos uma conta com      │
│  este email. Deseja criar uma?      │
│                                     │
│                                     │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  │        Criar conta              ││
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  │    Tentar outro email           ││
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
└─────────────────────────────────────┘
```

**Espaçamentos:**
- Header: 16px padding top/bottom
- Entre campos: 24px
- Entre seções: 32px
- Botão: 24px margin top

**Estados de Erro:**
```
┌─────────────────────────────────────┐
│  Email                              │
│  ┌─────────────────────────────────┐│
│  │ email@inválido          [⚠️]    ││
│  └─────────────────────────────────┘│
│  Email inválido                     │ ← Texto erro (12px, Red 500)
│                                     │
```

---

## 📱 Tela 3: Cadastro - Etapa 1

```
┌─────────────────────────────────────┐
│  [←]  Criar conta            (1/2)  │
│                                     │
│                                     │
│  Nome completo *                    │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
│  Email *                            │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
│  Telefone (opcional)                │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
│  Data de nascimento (opcional)      │
│  ┌─────────────────────────────────┐│
│  │ DD/MM/AAAA              [📅]   ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  │        Continuar                ││
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
```

**Indicadores:**
- `*` = Campo obrigatório (12px, Red 500)
- `(opcional)` = Texto secundário (12px, Slate 500)

---

## 📱 Tela 4: Cadastro - Etapa 2

```
┌─────────────────────────────────────┐
│  [←]  Criar conta            (2/2)  │
│                                     │
│                                     │
│  Senha *                            │
│  ┌─────────────────────────────────┐│
│  │ ••••••••••              [👁]    ││
│  └─────────────────────────────────┘│
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ ← Indicador força
│  Fraca                              │
│                                     │
│  Confirmar senha *                   │
│  ┌─────────────────────────────────┐│
│  │ ••••••••••              [👁]    ││
│  └─────────────────────────────────┘│
│                                     │
│  ☐ Aceito os termos de uso e        │
│    política de privacidade          │
│                                     │
│                                     │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  │       Criar conta               ││
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
```

**Indicador de Força de Senha:**
- Fraca: Vermelho, 0-33%
- Média: Amarelo, 34-66%
- Forte: Verde, 67-100%

---

## 📱 Tela 5: Recuperação de Senha

```
┌─────────────────────────────────────┐
│  [←]  Recuperar senha               │
│                                     │
│                                     │
│          ┌───────────┐              │
│          │    📧     │              │
│          └───────────┘              │
│                                     │
│     Recuperar senha                 │
│                                     │
│  Digite seu email e enviaremos      │
│  um link para redefinir sua senha   │
│                                     │
│                                     │
│  Email                              │
│  ┌─────────────────────────────────┐│
│  │ seu@email.com                   ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  │      Enviar link                ││
│  │                                 ││
│  └─────────────────────────────────┘│
│                                     │
│                                     │
│  Voltar para login                 │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

**Estado de Sucesso:**
```
┌─────────────────────────────────────┐
│          ┌───────────┐              │
│          │    ✅     │              │
│          └───────────┘              │
│                                     │
│     Email enviado!                  │
│                                     │
│  Verifique sua caixa de entrada     │
│  e siga as instruções para          │
│  redefinir sua senha.               │
│                                     │
│  Não recebeu? Reenviar email        │
│                                     │
└─────────────────────────────────────┘
```

---

## 📱 Tela 6: Loading States

### Login em Progresso
```
┌─────────────────────────────────────┐
│  ┌─────────────────────────────────┐│
│  │                                 ││
│  │    [⏳] Entrando...             ││
│  │                                 ││
│  └─────────────────────────────────┘│
└─────────────────────────────────────┘
```

### Validação em Progresso
```
┌─────────────────────────────────────┐
│  Email                              │
│  ┌─────────────────────────────────┐│
│  │ email@exemplo.com      [⏳]    ││
│  └─────────────────────────────────┘│
│  Verificando...                     │
└─────────────────────────────────────┘
```

---

## 🎨 Especificações de Design Detalhadas

### Input Field

**Dimensões:**
- Altura: 48px
- Padding horizontal: 16px
- Padding vertical: 12px
- Border radius: 8px
- Border width: 1px

**Estados:**
- **Default**: Border Slate 200, Background White
- **Focus**: Border Indigo 500, Shadow (0 0 0 3px rgba(99, 102, 241, 0.1))
- **Error**: Border Red 500, Background Red 50
- **Disabled**: Border Slate 200, Background Slate 50, Opacity 0.6

**Tipografia:**
- Texto: 16px, Slate 900
- Placeholder: 16px, Slate 400
- Label: 14px, Slate 700, Margin bottom 8px
- Error: 12px, Red 500, Margin top 4px

### Button

**Dimensões:**
- Altura: 48px (large), 40px (medium), 32px (small)
- Padding horizontal: 24px (large), 20px (medium), 16px (small)
- Border radius: 8px
- Font size: 16px (large), 14px (medium), 12px (small)

**Estados:**
- **Default**: Background Indigo 500, Text White
- **Hover**: Background Indigo 600
- **Active**: Background Indigo 700
- **Disabled**: Background Slate 200, Text Slate 400, Opacity 0.6
- **Loading**: Spinner + texto, disabled state

### Checkbox

**Dimensões:**
- Tamanho: 20x20px
- Border radius: 4px
- Margin right: 12px

**Estados:**
- **Unchecked**: Border Slate 300, Background White
- **Checked**: Border Indigo 500, Background Indigo 500, Checkmark White
- **Disabled**: Opacity 0.5

---

## 📐 Grid System

**Layout:**
- Container: Full width com padding 24px
- Max width: 400px (centralizado)
- Gap entre elementos: 16px (padrão), 24px (seções)

**Breakpoints (para web):**
- Mobile: < 768px (full width)
- Tablet: 768px - 1024px (max 600px)
- Desktop: > 1024px (max 400px)

---

## 🎭 Animações

### Transições de Tela
- **Duração**: 300ms
- **Easing**: `ease-in-out`
- **Tipo**: Slide horizontal (iOS) / Fade (Android)

### Feedback de Interação
- **Button Press**: Scale 0.98 (100ms)
- **Input Focus**: Border color + shadow (200ms)
- **Error Appear**: Fade in + slide down (300ms)
- **Success Toast**: Slide up + fade in (400ms)

### Loading States
- **Spinner**: Rotate 360deg (1s linear infinite)
- **Skeleton**: Pulse opacity (1.5s ease-in-out infinite)

---

## ♿ Acessibilidade

### Níveis de Contraste
- **Texto normal**: Mínimo 4.5:1 (WCAG AA)
- **Texto grande**: Mínimo 3:1 (WCAG AA)
- **Componentes interativos**: Mínimo 3:1 (WCAG AA)

### Tamanhos de Toque
- **Mínimo**: 44x44px (iOS), 48x48px (Android)
- **Recomendado**: 48x48px (ambos)

### Navegação
- **Tab order**: Lógico e sequencial
- **Focus indicators**: Visíveis e claros
- **Skip links**: Para pular navegação repetitiva

---

**Documento criado em**: 2024
**Versão**: 1.0
**Status**: Wireframes Detalhados

