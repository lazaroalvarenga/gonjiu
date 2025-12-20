# Proposta Técnica: Fluxo de Autenticação Gonjiu

> **💡 Nova Proposta**: Veja também [AUTHENTICATION_UBER_LIKE.md](./AUTHENTICATION_UBER_LIKE.md) para uma experiência estilo Uber com telefone/SMS e design minimalista

## 📊 Análise de Mercado

### Benchmarking de Concorrentes

#### **Aplicativos de Transporte e Serviços (Uber, Airbnb, Zé Delivery)**

**Padrões Identificados:**
- **Onboarding progressivo**: Telas de boas-vindas antes do login
- **Login social proeminente**: Google/Apple como opção primária
- **Campos mínimos**: Email/telefone + senha
- **Recuperação de senha acessível**: Link sempre visível
- **Biometria**: Face ID/Touch ID como alternativa rápida
- **Validação em tempo real**: Feedback imediato de erros
- **Tom de voz**: Direto, amigável, profissional

**Exemplos Específicos:**
- **Uber**: Tela inicial com logo grande, campo de telefone/email, botão "Continuar" grande e destacado
- **Airbnb**: Hero image, foco em "Começar", login social acima do fold
- **Zé Delivery**: Cores vibrantes, CTA claro, login por telefone como padrão

#### **Aplicativos Fitness (SmartFit, BioRitmo, NextFit)**

**Padrões Identificados:**
- **Foco em resultados**: Imagens de pessoas treinando no background
- **Simplificação extrema**: Login por email ou telefone
- **Cadastro rápido**: Mínimo de campos (nome, email, senha)
- **Gamificação sutil**: Mensagens motivacionais
- **Tom de voz**: Motivacional, energético, mas profissional
- **Cores**: Vibrantes mas não agressivas (laranja, verde, azul)

**Exemplos Específicos:**
- **SmartFit**: Tela de login com foto de academia, botão "Entrar" grande, link para "Primeira vez?"
- **BioRitmo**: Design minimalista, foco em elegância, login social discreto
- **NextFit**: Interface moderna, onboarding com slides, login integrado ao cadastro

#### **Aplicativos de Design (Dribbble)**

**Padrões Identificados:**
- **Estética premium**: Design cuidadoso, espaçamento generoso
- **Foco em criatividade**: Visuals inspiradores
- **Login social como padrão**: GitHub, Google, Twitter
- **Tom de voz**: Criativo, inspirador, comunidade

### Análise Específica: Mercado de Artes Marciais/Academia

**Características do Público:**
- **Idade**: 18-45 anos (predominante)
- **Valores**: Disciplina, respeito, progresso, comunidade
- **Expectativas**: Interface limpa, funcional, que transmita seriedade
- **Comportamento**: Busca por praticidade, mas valoriza tradição

**Tom de Voz Gonjiu:**
- **Profissional e respeitoso**: Reflete os valores das artes marciais
- **Motivacional mas não exagerado**: Inspira sem ser infantil
- **Direto e claro**: Comunicação objetiva
- **Inclusivo**: Acolhe todos os níveis (iniciante a avançado)

---

## 🎨 Proposta de Design e Fluxo

### Princípios de Design (Base Web - Uber)

1. **Acessibilidade Primeiro**: Contraste WCAG AA, suporte a leitores de tela
2. **Consistência**: Componentes reutilizáveis, padrões claros
3. **Performance**: Carregamento rápido, animações suaves
4. **Inclusão**: Suporte RTL, múltiplos idiomas
5. **Clareza**: Hierarquia visual clara, feedback imediato

### Paleta de Cores (Base Web Adaptada)

**Cores Primárias:**
- **Primary**: `#6366f1` (Indigo 500) - Ação principal, botões
- **Primary Dark**: `#4f46e5` (Indigo 600) - Hover, estados ativos
- **Primary Light**: `#818cf8` (Indigo 400) - Estados desabilitados

**Cores Neutras:**
- **Background**: `#ffffff` (Branco) - Fundo principal
- **Surface**: `#f8fafc` (Slate 50) - Cards, superfícies elevadas
- **Border**: `#e2e8f0` (Slate 200) - Divisores, bordas
- **Text Primary**: `#0f172a` (Slate 900) - Texto principal
- **Text Secondary**: `#64748b` (Slate 500) - Texto secundário

**Cores Semânticas:**
- **Success**: `#10b981` (Green 500) - Confirmações
- **Error**: `#ef4444` (Red 500) - Erros
- **Warning**: `#f59e0b` (Amber 500) - Avisos
- **Info**: `#3b82f6` (Blue 500) - Informações

### Tipografia (Base Web)

**Fontes:**
- **Primary**: System font stack (SF Pro no iOS, Roboto no Android)
- **Weights**: 400 (Regular), 500 (Medium), 600 (Semibold), 700 (Bold)

**Hierarquia:**
- **Heading 1**: 32px, Semibold - Títulos principais
- **Heading 2**: 24px, Semibold - Subtítulos
- **Body Large**: 18px, Regular - Texto destacado
- **Body**: 16px, Regular - Texto padrão
- **Body Small**: 14px, Regular - Texto secundário
- **Caption**: 12px, Regular - Labels, hints

### Espaçamento (Base Web)

**Sistema 4px:**
- `4px` - Espaçamento mínimo
- `8px` - Elementos relacionados
- `12px` - Grupos pequenos
- `16px` - Grupos médios
- `24px` - Seções
- `32px` - Seções grandes
- `48px` - Espaçamento entre telas

---

## 📱 Fluxo de Autenticação Proposto

### Diagrama de Fluxo

```
                    [Splash/Onboarding]
                            │
                            ▼
                    [Login - Email]
                            │
                            ├─ Email existe + tem senha ──► [Login - Senha] ──► [Home]
                            │
                            ├─ Email existe + sem senha ──► [Primeiro Acesso] ──► [Home]
                            │
                            └─ Email não existe ──► [Email Não Encontrado]
                                                           │
                                                           ├─ Criar conta ──► [Cadastro] ──► [Home]
                                                           │
                                                           └─ Tentar outro email ──► [Login - Email]
```

### Vantagens do Fluxo Separado

1. **Tratamento de Usuários Sem Senha**: Permite convites, cadastros incompletos, primeiro acesso
2. **Melhor UX**: Usuário só vê o que precisa (senha apenas se necessário)
3. **Flexibilidade**: Suporta múltiplos cenários (novo usuário, retorno, convite)
4. **Segurança**: Verificação de email antes de expor campo de senha
5. **Redução de Erros**: Menos campos = menos chance de erro do usuário

### 1. Tela Inicial (Splash/Onboarding)

**Objetivo**: Primeira impressão, estabelecer identidade visual

**Elementos:**
- Logo Gonjiu centralizado (animação fade-in)
- Tagline: "Sua jornada nas artes marciais começa aqui"
- Background: Gradiente sutil (indigo → slate) ou imagem de fundo opcional
- Botão primário: "Começar"
- Link discreto: "Já tem conta? Entrar"

**Comportamento:**
- Se usuário já logado → Redireciona para home
- Se primeira vez → Mostra onboarding (3 slides opcionais)
- Se retornando → Mostra tela de login

**Design:**
```
┌─────────────────────────┐
│                         │
│      [Logo Gonjiu]      │
│                         │
│  Sua jornada nas artes  │
│  marciais começa aqui   │
│                         │
│                         │
│   [Começar] (Primary)   │
│                         │
│  Já tem conta? Entrar   │
│                         │
└─────────────────────────┘
```

### 2. Tela de Login

**Objetivo**: Autenticação rápida e segura

**Elementos:**
- Header: Logo pequeno + "Entrar"
- Campo Email (com validação em tempo real)
- Campo Senha (com toggle mostrar/ocultar)
- Checkbox "Lembrar-me"
- Link "Esqueceu a senha?"
- Botão primário "Entrar" (desabilitado até campos válidos)
- Divisor "ou"
- Botões login social (Google, Apple - se disponível)
- Link "Não tem conta? Criar conta"

**Validações:**
- Email: Formato válido, feedback imediato
- Senha: Mínimo 6 caracteres, feedback imediato
- Erro: Mensagem clara abaixo do campo específico

**Estados:**
- **Default**: Campos vazios, botão desabilitado
- **Validando**: Loading no botão, campos desabilitados
- **Erro**: Mensagem de erro, campos habilitados
- **Sucesso**: Redireciona para home

**Design:**
```
┌─────────────────────────┐
│  [Logo]      Entrar     │
│                         │
│  Email                  │
│  ┌───────────────────┐ │
│  │ email@exemplo.com │ │
│  └───────────────────┘ │
│                         │
│  Senha                  │
│  ┌───────────────────┐ │
│  │ ••••••••••  [👁]  │ │
│  └───────────────────┘ │
│                         │
│  ☑ Lembrar-me           │
│                         │
│  Esqueceu a senha?      │
│                         │
│  ┌───────────────────┐ │
│  │      Entrar       │ │
│  └───────────────────┘ │
│                         │
│  ─────── ou ───────     │
│                         │
│  [Google]  [Apple]       │
│                         │
│  Não tem conta?         │
│  Criar conta            │
└─────────────────────────┘
```

### 3. Tela de Recuperação de Senha

**Objetivo**: Recuperação segura e simples

**Elementos:**
- Header: "Recuperar senha"
- Texto explicativo: "Digite seu email e enviaremos um link para redefinir sua senha"
- Campo Email
- Botão "Enviar link"
- Link "Voltar para login"

**Estados:**
- **Enviado**: Mensagem de sucesso, instruções
- **Erro**: Email não encontrado ou inválido

### 4. Tela de Cadastro

**Objetivo**: Onboarding rápido e completo

**Contexto**: Pode ser acessada de duas formas:
1. **Fluxo direto**: Usuário clica "Criar conta" na tela inicial
2. **Fluxo após email não encontrado**: Usuário confirma criação após email não existir

**Etapas (Wizard):**

**Etapa 1: Informações Básicas**
- Nome completo
- Email (pré-preenchido se veio do fluxo 2d)
- Telefone (opcional)
- Data de nascimento (opcional)
- Botão "Continuar"

**Etapa 2: Segurança**
- Senha (com indicador de força)
- Confirmar senha
- Checkbox "Aceito os termos de uso e política de privacidade"
- Botão "Criar conta"

**Validações:**
- Nome: Mínimo 2 caracteres
- Email: Formato válido, não cadastrado (verificar no servidor)
- Senha: Mínimo 6 caracteres, indicador visual de força
- Confirmação: Deve coincidir com senha
- Termos: Obrigatório aceitar

**Design:**
```
┌─────────────────────────┐
│  [<]  Criar conta (1/2) │
│                         │
│  Nome completo *        │
│  ┌───────────────────┐ │
│  │                   │ │
│  └───────────────────┘ │
│                         │
│  Email *                │
│  ┌───────────────────┐ │
│  │ joao@exemplo.com  │ │ ← Pré-preenchido se veio de 2d
│  └───────────────────┘ │
│                         │
│  Telefone (opcional)    │
│  ┌───────────────────┐ │
│  │                   │ │
│  └───────────────────┘ │
│                         │
│  ┌───────────────────┐ │
│  │    Continuar      │ │
│  └───────────────────┘ │
└─────────────────────────┘
```

### 5. Tela de Verificação de Email (Opcional)

**Objetivo**: Confirmar email antes de usar o app

**Elementos:**
- Ícone de email
- Título: "Verifique seu email"
- Texto: "Enviamos um link de verificação para seu email"
- Botão "Reenviar email"
- Link "Já verificou? Continuar"

---

## 🔧 Especificações Técnicas

### Componentes Base Web Necessários

#### **Input**
```typescript
<Input
  label="Email"
  placeholder="seu@email.com"
  value={email}
  onChange={setEmail}
  error={emailError}
  required
  autoCapitalize="none"
  keyboardType="email-address"
/>
```

**Props:**
- `label`: string (obrigatório)
- `placeholder`: string
- `value`: string
- `onChange`: (value: string) => void
- `error`: string | undefined
- `required`: boolean
- `secureTextEntry`: boolean (para senha)
- `autoCapitalize`: 'none' | 'sentences' | 'words' | 'characters'
- `keyboardType`: 'default' | 'email-address' | 'numeric' | 'phone-pad'

#### **Button**
```typescript
<Button
  title="Entrar"
  onPress={handleLogin}
  variant="primary"
  size="large"
  loading={isLoading}
  disabled={!isValid}
/>
```

**Variants:**
- `primary`: Botão principal (indigo)
- `secondary`: Botão secundário (outline)
- `tertiary`: Botão texto (sem background)

**Sizes:**
- `small`: 32px altura
- `medium`: 40px altura
- `large`: 48px altura (padrão para CTAs principais)

#### **Checkbox**
```typescript
<Checkbox
  label="Lembrar-me"
  checked={rememberMe}
  onChange={setRememberMe}
/>
```

#### **Divider**
```typescript
<Divider label="ou" />
```

#### **Toast/Notification**
```typescript
<Toast
  message="Email ou senha incorretos"
  variant="error"
  duration={3000}
/>
```

**Variants:**
- `success`: Verde
- `error`: Vermelho
- `warning`: Amarelo
- `info`: Azul

### Hooks Customizados

#### **useAuth**
```typescript
const {
  user,
  session,
  isLoading,
  isAuthenticated,
  login,
  logout,
  signUp,
  resetPassword,
} = useAuth();
```

#### **useForm**
```typescript
const {
  values,
  errors,
  touched,
  handleChange,
  handleBlur,
  handleSubmit,
  isValid,
} = useForm({
  initialValues: { email: '', password: '' },
  validationSchema: LoginSchema,
  onSubmit: handleLogin,
});
```

### Validação (Zod)

```typescript
// packages/types/src/auth.ts
export const LoginSchema = z.object({
  email: z
    .string()
    .email('Email inválido')
    .min(1, 'Email é obrigatório'),
  password: z
    .string()
    .min(6, 'Senha deve ter no mínimo 6 caracteres')
    .min(1, 'Senha é obrigatória'),
});

export const SignUpSchema = z.object({
  full_name: z
    .string()
    .min(2, 'Nome deve ter no mínimo 2 caracteres')
    .min(1, 'Nome é obrigatório'),
  email: z
    .string()
    .email('Email inválido')
    .min(1, 'Email é obrigatório'),
  phone: z.string().optional(),
  birth_date: z.string().date().optional(),
  password: z
    .string()
    .min(6, 'Senha deve ter no mínimo 6 caracteres')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Senha deve conter letras maiúsculas, minúsculas e números'
    ),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Senhas não coincidem',
  path: ['confirmPassword'],
});
```

### Integração com Supabase

```typescript
// apps/mobile/hooks/useAuth.ts
import { createBrowserClient } from '@gonjiu/supabase';
import { useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';

export type EmailCheckResult = {
  exists: boolean;
  hasPassword: boolean;
  profile?: {
    id: string;
    full_name: string;
    email: string;
  };
};

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.EXPO_PUBLIC_SUPABASE_URL!,
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    // Verificar sessão existente
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    // Escutar mudanças de autenticação
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  /**
   * Verifica se email existe e se tem senha configurada
   * Usado na primeira etapa do login
   */
  const checkEmail = async (email: string): Promise<EmailCheckResult> => {
    // Verificar se existe perfil com este email
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (error || !profile) {
      return { exists: false, hasPassword: false };
    }

    // Verificar se existe usuário no auth com senha
    // Nota: Supabase não expõe diretamente se tem senha
    // Solução: Tentar fazer sign in e verificar erro específico
    // OU: Adicionar campo has_password na tabela profiles
    // Por ora, assumimos que se profile existe, pode ter senha
    
    // Alternativa: Verificar via API customizada
    const response = await fetch(`${API_URL}/auth/check-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    const result = await response.json();
    return {
      exists: true,
      hasPassword: result.hasPassword,
      profile: {
        id: profile.id,
        full_name: profile.full_name,
        email: profile.email,
      },
    };
  };

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  };

  /**
   * Cria senha para usuário existente (primeiro acesso)
   */
  const createPassword = async (email: string, password: string) => {
    // Primeiro, verificar se email existe mas não tem senha
    const checkResult = await checkEmail(email);
    
    if (!checkResult.exists) {
      throw new Error('Email não encontrado');
    }

    if (checkResult.hasPassword) {
      throw new Error('Usuário já possui senha. Use a tela de login.');
    }

    // Criar senha via API customizada ou Supabase Admin
    // Nota: Supabase Auth não permite criar senha diretamente
    // Solução: Usar API customizada com service role key
    const response = await fetch(`${API_URL}/auth/create-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }

    // Após criar senha, fazer login automaticamente
    return login(email, password);
  };

  const signUp = async (email: string, password: string, metadata: any) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    });

    if (error) throw error;
    return data;
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.EXPO_PUBLIC_APP_URL}/reset-password`,
    });

    if (error) throw error;
  };

  return {
    user,
    session,
    isLoading,
    isAuthenticated: !!session,
    checkEmail,
    login,
    createPassword,
    logout,
    signUp,
    resetPassword,
  };
}
```

### Nova Rota API: Verificar Email

```typescript
// apps/api/src/routes/auth.ts

// Verificar se email existe e se tem senha
router.post('/check-email', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    
    if (!email || !z.string().email().safeParse(email).success) {
      res.status(400).json({ error: 'Email inválido' });
      return;
    }

    const supabase = createServerClient(supabaseUrl, supabaseKey);

    // Verificar se existe perfil
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (!profile) {
      res.json({ exists: false, hasPassword: false });
      return;
    }

    // Verificar se tem senha no auth
    // Nota: Supabase não expõe isso diretamente
    // Solução 1: Tentar sign in e verificar erro
    // Solução 2: Adicionar campo has_password na tabela profiles
    // Por ora, vamos usar solução 2 (mais eficiente)
    
    // Se usar solução 1:
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: 'dummy_check', // Senha dummy só para verificar
    });

    // Se erro for "Invalid login credentials", pode ter senha mas errada
    // Se erro for "Email not confirmed" ou outro, pode não ter senha
    // Melhor: adicionar campo has_password na tabela profiles

    // Solução 2 (recomendada): Campo na tabela
    const hasPassword = profile.has_password ?? false;

    res.json({
      exists: true,
      hasPassword,
      profile: {
        id: profile.id,
        full_name: profile.full_name,
        email: profile.email,
      },
    });
  } catch (error) {
    console.error('Check email error:', error);
    res.status(500).json({ error: 'Failed to check email' });
  }
});

// Criar senha para usuário existente
router.post('/create-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    
    // Validar
    if (!email || !password) {
      res.status(400).json({ error: 'Email e senha são obrigatórios' });
      return;
    }

    const supabase = createServerClient(supabaseUrl, supabaseKey);

    // Verificar se perfil existe
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (!profile) {
      res.status(404).json({ error: 'Email não encontrado' });
      return;
    }

    // Verificar se já tem senha
    if (profile.has_password) {
      res.status(400).json({ error: 'Usuário já possui senha' });
      return;
    }

    // Criar/atualizar senha usando Admin API
    // Nota: Requer service role key
    const { data: authUser } = await supabase.auth.admin.getUserByEmail(email);
    
    if (!authUser.user) {
      // Criar usuário no auth
      const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true, // Auto-confirmar se necessário
      });

      if (createError) throw createError;
    } else {
      // Atualizar senha do usuário existente
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        authUser.user.id,
        { password }
      );

      if (updateError) throw updateError;
    }

    // Atualizar flag has_password no perfil
    await supabase
      .from('profiles')
      .update({ has_password: true })
      .eq('id', profile.id);

    res.json({ success: true });
  } catch (error) {
    console.error('Create password error:', error);
    res.status(500).json({ error: 'Failed to create password' });
  }
});
```

### Atualizar has_password no Cadastro

```typescript
// Quando usuário cria conta com senha
router.post('/signup', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, full_name, ...metadata } = req.body;
    
    // Criar usuário no Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    });

    if (authError) throw authError;

    // Criar perfil (já com has_password = true pois criou com senha)
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user!.id,
        email,
        full_name,
        has_password: true, // ← Importante: marcar como true
        // ... outros campos
      })
      .select()
      .single();

    if (profileError) throw profileError;

    res.json({ user: profile, session: authData.session });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

    res.json({ success: true });
  } catch (error) {
    console.error('Create password error:', error);
    res.status(500).json({ error: 'Failed to create password' });
  }
});
```

### Proteção de Rotas

```typescript
// apps/mobile/app/_layout.tsx
import { useAuth } from '../hooks/useAuth';
import { Redirect } from 'expo-router';

export default function RootLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  return (
    <Stack>
      <Stack.Screen name="(student)" />
      <Stack.Screen name="(admin)" />
    </Stack>
  );
}
```

---

## 📐 Guia de Implementação

### Fase 1: Componentes Base (Semana 1)

1. **Input Component**
   - [ ] Criar componente base com Base Web
   - [ ] Estados: default, focus, error, disabled
   - [ ] Validação visual
   - [ ] Suporte a ícones (prefix/suffix)

2. **Button Component**
   - [ ] Variants: primary, secondary, tertiary
   - [ ] Sizes: small, medium, large
   - [ ] Estados: loading, disabled
   - [ ] Animações de feedback

3. **Checkbox Component**
   - [ ] Estados: checked, unchecked, indeterminate
   - [ ] Acessibilidade completa

4. **Toast/Notification**
   - [ ] Variants: success, error, warning, info
   - [ ] Auto-dismiss
   - [ ] Posicionamento

### Fase 2: Hooks e Lógica (Semana 1-2)

1. **useAuth Hook**
   - [ ] Integração com Supabase
   - [ ] Persistência de sessão
   - [ ] Refresh token automático

2. **useForm Hook**
   - [ ] Validação com Zod
   - [ ] Estados de erro
   - [ ] Submit handling

3. **Validações Zod**
   - [ ] LoginSchema
   - [ ] SignUpSchema
   - [ ] ResetPasswordSchema

### Fase 3: Telas (Semana 2)

1. **Tela de Login**
   - [ ] Layout completo
   - [ ] Integração com useAuth
   - [ ] Validação em tempo real
   - [ ] Tratamento de erros

2. **Tela de Cadastro**
   - [ ] Wizard de 2 etapas
   - [ ] Validação progressiva
   - [ ] Integração com Supabase

3. **Tela de Recuperação**
   - [ ] Formulário simples
   - [ ] Feedback de envio

### Fase 4: Polimento (Semana 2-3)

1. **Animações**
   - [ ] Transições suaves
   - [ ] Loading states
   - [ ] Feedback visual

2. **Acessibilidade**
   - [ ] Labels para leitores de tela
   - [ ] Navegação por teclado
   - [ ] Contraste adequado

3. **Testes**
   - [ ] Testes unitários (hooks)
   - [ ] Testes de integração (fluxo completo)
   - [ ] Testes de acessibilidade

---

## 🎯 Métricas de Sucesso

### UX Metrics
- **Tempo médio de login**: < 10 segundos
- **Taxa de erro**: < 5%
- **Taxa de abandono**: < 15%
- **Satisfação (NPS)**: > 50

### Technical Metrics
- **Tempo de carregamento**: < 2s
- **Taxa de erro de API**: < 1%
- **Cobertura de testes**: > 80%

---

## 📚 Referências

### Design Systems
- [Base Web Documentation](https://baseweb.design/)
- [Uber Design Principles](https://www.uber.com/newsroom/design/)
- [Material Design](https://material.io/design)

### UX Research
- [Nielsen Norman Group - Login UX](https://www.nngroup.com/articles/login-form/)
- [Baymard Institute - E-commerce UX](https://baymard.com/)

### Concorrentes Analisados
- Uber App (iOS/Android)
- Airbnb App (iOS/Android)
- SmartFit App (iOS/Android)
- BioRitmo App (iOS/Android)
- Zé Delivery App (iOS/Android)
- Dribbble Web/App

---

## ✅ Checklist de Implementação

### Componentes
- [ ] Input (com todos os estados)
- [ ] Button (com todas as variants)
- [ ] Checkbox
- [ ] Divider
- [ ] Toast/Notification
- [ ] Loading Spinner
- [ ] Password Strength Indicator

### Hooks
- [ ] useAuth
- [ ] useForm
- [ ] useValidation

### Telas
- [ ] Splash/Onboarding
- [ ] Login
- [ ] Cadastro (Wizard)
- [ ] Recuperação de Senha
- [ ] Verificação de Email (opcional)

### Integração
- [ ] Supabase Auth
- [ ] Rota API `/auth/check-email` (verificar email e senha)
- [ ] Rota API `/auth/create-password` (criar senha para usuário existente)
- [ ] Campo `has_password` na tabela `profiles` (migration)
- [ ] Atualizar `has_password` no cadastro e criação de senha
- [ ] Proteção de Rotas
- [ ] Persistência de Sessão
- [ ] Refresh Token

### Polimento
- [ ] Animações
- [ ] Acessibilidade
- [ ] Testes
- [ ] Documentação

---

**Documento criado em**: 2024
**Versão**: 2.0 - Fluxo Separado Email/Senha
**Autor**: Equipe Gonjiu
**Status**: Proposta Técnica - Aguardando Aprovação

---

## 📝 Changelog

### Versão 2.0 (Atual)
- ✅ **Fluxo separado de Email/Senha**: Permite tratamento de usuários sem senha
- ✅ **Nova tela "Primeiro Acesso"**: Para usuários que existem mas não têm senha
- ✅ **Nova tela "Email Não Encontrado"**: Oferece criar conta quando email não existe
- ✅ **Campo `has_password`**: Migration adicionada para rastrear senha
- ✅ **Novas rotas API**: `/auth/check-email` e `/auth/create-password`
- ✅ **Melhor UX**: Usuário só vê campos necessários em cada etapa

### Versão 1.0
- Proposta inicial com fluxo tradicional (email + senha juntos)

