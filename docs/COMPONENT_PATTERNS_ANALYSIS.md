# Análise de Padrões de Componentes - login.tsx

Análise completa dos componentes e padrões de design aplicados na tela de login, documentando os ajustes finos que devem ser seguidos em todos os componentes futuros.

**Data**: 2025-01-27  
**Arquivo de referência**: `apps/mobile/app/login.tsx`

---

## 📋 Visão Geral

A tela de login (`login.tsx`) utiliza três componentes principais do `@gonjiu/ui`:
1. **Screen** - Container principal
2. **Input** - Campo de entrada de texto
3. **Button** - Botão de ação

Cada componente segue padrões específicos baseados no Base Web (Uber) design system, com ajustes finos para React Native.

---

## 🎨 Padrões de Design Tokens

### Cores

#### Cores Principais
```typescript
// Background
backgroundColor: '#FFFFFF' // Branco puro para telas

// Texto
color: '#000000' // Preto para texto principal
color: '#EF4444' // Red 500 para erros
color: '#6B7280' // Gray 500 para texto secundário
color: '#9CA3AF' // Gray 400 para texto terciário

// Borders e Dividers
borderColor: '#E5E7EB' // Gray 200 para dividers
borderColor: '#F3F3F3' // Gray muito claro para inputs inativos
borderColor: '#000000' // Preto para inputs focados
borderColor: '#EF4444' // Red 500 para inputs com erro

// Backgrounds de Input
backgroundColor: '#F3F3F3' // Gray muito claro para input background
```

#### Hierarquia de Cores

1. **Primária (Preto)**: `#000000`
   - Texto principal
   - Borders de inputs focados
   - Botões primários (já no Button component)

2. **Semântica (Vermelho)**: `#EF4444` (Red 500)
   - Estados de erro
   - Mensagens de erro
   - Borders de inputs com erro

3. **Neutras (Cinzas)**:
   - `#6B7280` (Gray 500) - Texto secundário (divider "ou")
   - `#9CA3AF` (Gray 400) - Texto terciário (termos)
   - `#E5E7EB` (Gray 200) - Dividers
   - `#F3F3F3` - Background de inputs

4. **Branco**: `#FFFFFF`
   - Background de telas

---

### Tipografia

#### Escala Tipográfica Aplicada

```typescript
// Título Principal (H1-like)
fontSize: 24
lineHeight: 40
color: '#000000'
fontWeight: (padrão, não especificado)

// Texto de Erro
fontSize: 14
color: '#EF4444'

// Texto Divider
fontSize: 14
color: '#6B7280'

// Texto de Termos (Caption)
fontSize: 12
color: '#9CA3AF'
lineHeight: 16
```

#### Padrões Observados

1. **Títulos**: 24px com line-height de 40px (ratio ~1.67)
2. **Body/Corpo**: 16px (padrão do Input e Button)
3. **Textos Secundários**: 14px
4. **Captions/Termos**: 12px com line-height 16px (ratio 1.33)

---

### Espaçamento

#### Sistema de Espaçamento Baseado em 4px/8px

```typescript
// Padding Horizontal da Tela
paddingHorizontal: 24 // 3 * 8px

// Padding Vertical da Tela
paddingVertical: 48 // 6 * 8px

// Margens entre Elementos
marginBottom: 8   // 1 * 8px (entre title e input)
marginBottom: 16  // 2 * 8px (entre input e button, button e divider)
marginBottom: 12  // 1.5 * 8px (divider margin)

// Padding de Inputs (dentro do componente Input)
paddingHorizontal: 12 // 1.5 * 8px
paddingVertical: 10   // Não segue escala exata, mas próximo

// Gaps
gap: 8 // Entre botões sociais
```

#### Hierarquia de Espaçamento

1. **Espaçamento de Tela**: 24px horizontal, 48px vertical
2. **Espaçamento entre Elementos**: 8px, 12px, 16px
3. **Espaçamento Interno de Componentes**: 12px horizontal

---

## 🧩 Componentes Detalhados

### 1. Screen Component

**Uso no login.tsx:**
```tsx
<Screen style={styles.container}>
  {/* conteúdo */}
</Screen>
```

**Estilos aplicados:**
```typescript
container: {
  flex: 1,
  backgroundColor: '#FFFFFF',
}
```

**Padrões:**
- Sempre usa `flex: 1` para ocupar tela inteira
- Background branco padrão
- Aceita `style` prop para customização

---

### 2. Input Component

**Uso no login.tsx:**
```tsx
<Input
  placeholder="Informar e-mail"
  value={email}
  onChangeText={(text: string) => {
    setEmail(text);
    setError('');
  }}
  keyboardType="email-address"
  autoCapitalize="none"
  autoFocus
  error={!!error}
  editable={!loading}
/>
```

**Padrões Observados:**

#### Dimensões
```typescript
height: 48          // Altura fixa (6 * 8px)
paddingHorizontal: 12  // Padding interno horizontal
paddingVertical: 10    // Padding interno vertical
borderRadius: 8     // Border radius (1 * 8px)
```

#### Estados Visuais

1. **Estado Inicial/Normal**:
   ```typescript
   borderWidth: 2
   borderColor: '#F3F3F3'
   backgroundColor: '#F3F3F3'
   color: '#000000'
   ```

2. **Estado Focado**:
   ```typescript
   borderColor: '#000000'
   borderWidth: 2  // Mantém mesma largura
   ```

3. **Estado de Erro**:
   ```typescript
   borderColor: '#EF4444'
   color: '#EF4444'
   ```

#### Placeholder
```typescript
placeholderTextColor: '#5E5E5E'  // Gray médio
```

**Nota**: Há uma inconsistência - no componente Input, o `placeholderTextColor` está como `#5E5E5E`, mas no login.tsx não é especificado. O componente usa seu padrão interno.

#### Comportamento

- Gerencia estado de foco internamente (`isFocused`)
- Propaga `onFocus` e `onBlur` do usuário
- Estado de erro controlado externamente via prop `error`
- Aceita todas as props padrão de `TextInputProps`

---

### 3. Button Component

**Uso no login.tsx:**
```tsx
// Botão Primário
<Button
  title="Continuar"
  onPress={handleContinue}
  disabled={loading || !email.trim()}
  fullWidth
/>

// Botão Secundário
<Button
  title="Continuar com o Google"
  variant="secondary"
  onPress={() => {}}
  fullWidth
/>
```

**Padrões Observados:**

#### Variantes

1. **Primary (padrão)**:
   ```typescript
   backgroundColor: '#000000'
   textColor: '#FFFFFF'
   ```

2. **Secondary**:
   ```typescript
   backgroundColor: '#E8E8E8'  // Gray claro
   textColor: '#000000'
   ```

#### Dimensões

**Size Large (padrão)**:
```typescript
height: 48          // Mesma altura que Input (consistência visual)
paddingHorizontal: 24  // Padding interno (3 * 8px)
borderRadius: 8     // Mesmo border radius que Input
```

#### Typography
```typescript
fontSize: 16        // Mesmo que Input
fontWeight: '500'   // Medium weight
lineHeight: 20      // Ratio ~1.25
```

#### Estado Disabled
```typescript
opacity: 0.5  // Reduz opacidade quando disabled
```

#### Layout
- `fullWidth` usado consistentemente em botões de ação principal
- Espaçamento entre botões: `gap: 8` quando múltiplos botões

---

### 4. Text Component (Uso Direto do React Native)

**Uso no login.tsx:**
```tsx
// Título
<Text style={styles.title}>Qual é o seu e-mail?</Text>

// Erro
{error ? <Text style={styles.errorText}>{error}</Text> : null}

// Divider
<Text style={styles.dividerText}>ou</Text>

// Termos
<Text style={styles.termsText}>
  Ao continuar, você concorda...
</Text>
```

**Observação**: O componente `Text` do `@gonjiu/ui` não está sendo usado diretamente. Os textos estão usando o `Text` do React Native com estilos customizados. Isso pode ser uma oportunidade de padronização futura.

---

## 📐 Layout Patterns

### Estrutura de Layout

```tsx
<Screen>
  <KeyboardAvoidingView>
    <ScrollView>
      <View style={styles.content}>
        {/* Elementos */}
      </View>
    </ScrollView>
  </KeyboardAvoidingView>
</Screen>
```

**Padrões:**
1. **Screen** como container raiz
2. **KeyboardAvoidingView** para evitar sobreposição do teclado (iOS: 'padding', Android: 'height')
3. **ScrollView** para permitir scroll quando necessário
4. **View content** com `maxWidth: 328` e `alignSelf: 'center'` para centralizar conteúdo

### Centralização de Conteúdo

```typescript
content: {
  width: '100%',
  maxWidth: 328,  // Largura máxima do conteúdo
  alignSelf: 'center',  // Centraliza horizontalmente
}
```

**Padrão**: Conteúdo centralizado com largura máxima de 328px (baseado em design mobile-first).

---

## 🎯 Padrões de Interação

### Validação de Email

```typescript
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};
```

**Padrões:**
- Validação em tempo real (onChangeText limpa erro)
- Mensagens de erro específicas
- Erro exibido abaixo do input
- Input mostra estado visual de erro

### Estado de Loading

```typescript
disabled={loading || !email.trim()}
editable={!loading}
```

**Padrões:**
- Botão desabilitado durante loading
- Input não editável durante loading
- Loading state gerenciado localmente

### Limpeza de Erro

```typescript
onChangeText={(text: string) => {
  setEmail(text);
  setError('');  // Limpa erro ao digitar
}}
```

**Padrão**: Erros são limpos automaticamente quando usuário começa a digitar novamente.

---

## 🔍 Inconsistências e Oportunidades de Melhoria

### 1. Placeholder Color
- **Input.tsx**: `placeholderTextColor: '#5E5E5E'`
- **Análise**: Cor diferente do padrão de cores do design system
- **Sugestão**: Revisar para alinhar com tokens de design (possivelmente `#9CA3AF` Gray 400)

### 2. Padding Vertical do Input
- **Input.tsx**: `paddingVertical: 10`
- **Análise**: Não segue escala de 4px/8px
- **Sugestão**: Considerar `paddingVertical: 12` (1.5 * 8px) para consistência

### 3. Uso de Text Component
- **login.tsx**: Usa `Text` do React Native diretamente
- **Análise**: Existe `Text` component no `@gonjiu/ui` que não está sendo usado
- **Sugestão**: Migrar para usar componente do design system quando possível

### 4. Border Radius
- **Input**: `borderRadius: 8`
- **Button**: `borderRadius: 8`
- **Análise**: Consistente ✅

### 5. Height Consistência
- **Input**: `height: 48`
- **Button (large)**: `height: 48`
- **Análise**: Perfeita consistência ✅

---

## ✅ Checklist de Padrões para Novos Componentes

Ao criar novos componentes, seguir estes padrões:

### Cores
- [ ] Usar paleta definida (preto, cinzas, vermelho para erros)
- [ ] Background branco para telas
- [ ] Background `#F3F3F3` para inputs inativos
- [ ] Border preto para estados focados
- [ ] Border/cor vermelha para estados de erro

### Tipografia
- [ ] Títulos: 24px, line-height 40px
- [ ] Body: 16px
- [ ] Secundário: 14px
- [ ] Caption: 12px, line-height 16px
- [ ] Usar `fontWeight: '500'` para botões

### Espaçamento
- [ ] Seguir escala de 8px (8, 12, 16, 24, 32, 48)
- [ ] Padding horizontal de tela: 24px
- [ ] Padding vertical de tela: 48px
- [ ] Margens entre elementos: 8px, 12px, ou 16px

### Dimensões
- [ ] Inputs e botões: height 48px
- [ ] Border radius: 8px
- [ ] Border width: 2px para inputs

### Estados
- [ ] Estado normal, focado, erro, disabled
- [ ] Transições suaves quando aplicável
- [ ] Feedback visual claro para interações

### Layout
- [ ] Usar Screen como container raiz
- [ ] KeyboardAvoidingView quando necessário
- [ ] ScrollView para conteúdo extenso
- [ ] Conteúdo centralizado com maxWidth quando apropriado

---

## 📚 Referências

- **Base Web**: https://baseweb.design/
- **Design System Doc**: `docs/DESIGN_SYSTEM.md`
- **Design Tokens**: `docs/DESIGN_TOKENS_VAUE.md`
- **Componentes UI**: `packages/ui/src/`

---

## 🔄 Próximos Passos

1. **Padronizar Text Component**: Criar variantes adequadas no componente Text do `@gonjiu/ui`
2. **Revisar Placeholder Color**: Alinhar com design tokens
3. **Documentar Tokens**: Criar arquivo de tokens reutilizáveis
4. **Criar Storybook**: Documentar componentes visualmente
5. **Testes Visuais**: Garantir consistência entre componentes

---

**Última atualização**: 2025-01-27

