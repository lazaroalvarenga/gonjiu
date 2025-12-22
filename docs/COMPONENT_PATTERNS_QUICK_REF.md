# Referência Rápida - Padrões de Componentes

Guia rápido dos padrões identificados em `login.tsx` para aplicar em novos componentes.

---

## 🎨 Paleta de Cores

```typescript
// Cores Principais
const colors = {
  // Backgrounds
  white: '#FFFFFF',           // Background de telas
  inputBg: '#F3F3F3',        // Background de inputs inativos
  
  // Texto
  textPrimary: '#000000',     // Texto principal (preto)
  textSecondary: '#6B7280',   // Gray 500 - texto secundário
  textTertiary: '#9CA3AF',    // Gray 400 - texto terciário
  textError: '#EF4444',       // Red 500 - erros
  
  // Borders
  borderLight: '#F3F3F3',     // Border input inativo
  borderDefault: '#E5E7EB',   // Gray 200 - dividers
  borderFocused: '#000000',   // Border input focado
  borderError: '#EF4444',     // Border erro
  
  // Botões
  buttonPrimary: '#000000',   // Botão primário (background)
  buttonSecondary: '#E8E8E8', // Botão secundário (background)
};
```

---

## 📐 Dimensões Padrão

```typescript
// Alturas
const heights = {
  input: 48,      // Inputs e botões (6 * 8px)
  buttonLarge: 48,
};

// Border Radius
const borderRadius = {
  default: 8,     // Inputs, botões (1 * 8px)
};

// Border Width
const borderWidth = {
  input: 2,       // Inputs (sempre 2px)
};

// Padding
const padding = {
  screenH: 24,    // Horizontal da tela (3 * 8px)
  screenV: 48,    // Vertical da tela (6 * 8px)
  inputH: 12,     // Input horizontal (1.5 * 8px)
  inputV: 10,     // Input vertical (não segue escala exata)
  buttonH: 24,    // Botão horizontal (3 * 8px)
};

// Margens (escala de 8px)
const margins = {
  xs: 8,          // Pequeno (1 * 8px)
  sm: 12,         // Médio-pequeno (1.5 * 8px)
  md: 16,         // Médio (2 * 8px)
  lg: 24,         // Grande (3 * 8px)
  xl: 48,         // Extra grande (6 * 8px)
};
```

---

## 🔤 Tipografia

```typescript
const typography = {
  // Título Principal (H1)
  heading: {
    fontSize: 24,
    lineHeight: 40,
    color: '#000000',
  },
  
  // Corpo de Texto
  body: {
    fontSize: 16,
    lineHeight: 20,  // Para botões
    color: '#000000',
  },
  
  // Texto Secundário
  secondary: {
    fontSize: 14,
    color: '#6B7280',
  },
  
  // Caption/Termos
  caption: {
    fontSize: 12,
    lineHeight: 16,
    color: '#9CA3AF',
  },
  
  // Erro
  error: {
    fontSize: 14,
    color: '#EF4444',
  },
  
  // Botões
  button: {
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 20,
  },
};
```

---

## 🧩 Componentes - Padrões de Uso

### Input

```tsx
<Input
  placeholder="Texto do placeholder"
  value={value}
  onChangeText={setValue}
  error={!!error}           // Mostra estado de erro
  editable={!loading}       // Desabilita durante loading
  keyboardType="email-address"  // Tipo de teclado apropriado
  autoCapitalize="none"     // Para emails
  autoFocus                 // Quando apropriado
/>
```

**Estados:**
- Normal: border `#F3F3F3`, background `#F3F3F3`
- Focado: border `#000000`
- Erro: border `#EF4444`, texto `#EF4444`

---

### Button

```tsx
// Primário (padrão)
<Button
  title="Texto do Botão"
  onPress={handlePress}
  disabled={loading || !isValid}
  fullWidth              // Usar em ações principais
/>

// Secundário
<Button
  title="Texto do Botão"
  variant="secondary"
  onPress={handlePress}
  fullWidth
/>
```

**Variantes:**
- `primary`: Background preto, texto branco
- `secondary`: Background `#E8E8E8`, texto preto
- `disabled`: Opacity 0.5

---

### Layout de Tela

```tsx
<Screen style={styles.container}>
  <KeyboardAvoidingView
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    style={styles.keyboardView}
  >
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.content}>
        {/* Conteúdo aqui */}
      </View>
    </ScrollView>
  </KeyboardAvoidingView>
</Screen>
```

**Estilos base:**
```typescript
container: {
  flex: 1,
  backgroundColor: '#FFFFFF',
},
keyboardView: {
  flex: 1,
},
scrollContent: {
  flexGrow: 1,
  justifyContent: 'center',
  paddingHorizontal: 24,
  paddingVertical: 48,
},
content: {
  width: '100%',
  maxWidth: 328,      // Largura máxima centralizada
  alignSelf: 'center',
},
```

---

## ✅ Checklist de Implementação

### Cores
- [ ] Usar tokens de cor definidos
- [ ] Não inventar novas cores
- [ ] Manter consistência entre estados (normal, focado, erro, disabled)

### Espaçamento
- [ ] Seguir escala de 8px (8, 12, 16, 24, 32, 48)
- [ ] Padding de tela: 24px horizontal, 48px vertical
- [ ] Margens entre elementos: 8px, 12px, ou 16px

### Dimensões
- [ ] Inputs e botões: height 48px
- [ ] Border radius: 8px
- [ ] Border width: 2px (inputs)

### Tipografia
- [ ] Títulos: 24px / 40px line-height
- [ ] Body: 16px
- [ ] Botões: 16px, fontWeight 500
- [ ] Erros: 14px, cor vermelha

### Estados
- [ ] Implementar estados: normal, focado, erro, disabled
- [ ] Feedback visual claro
- [ ] Limpar erros ao interagir

### Layout
- [ ] Screen como container raiz
- [ ] KeyboardAvoidingView quando necessário
- [ ] ScrollView para conteúdo extenso
- [ ] Conteúdo centralizado (maxWidth 328px)

---

## 📝 Notas Importantes

1. **Consistência é chave**: Todos os componentes devem seguir os mesmos padrões
2. **Base Web como referência**: Quando em dúvida, consultar Base Web
3. **Acessibilidade**: Sempre considerar estados de foco, erro e disabled
4. **Mobile-first**: Design pensado primeiro para mobile
5. **Feedback visual**: Usuário deve sempre saber o estado atual

---

**Veja análise completa**: `COMPONENT_PATTERNS_ANALYSIS.md`

