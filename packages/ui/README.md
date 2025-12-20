# @gonjiu/ui

Componentes React Native compartilhados para o Gonjiu.

## 🎨 Design System

Este pacote segue os padrões do **Base Web (Uber)** como referência absoluta.

> **⚠️ Importante**: Todos os componentes devem seguir os princípios, padrões e tokens de design do Base Web. Consulte [docs/DESIGN_SYSTEM.md](../../docs/DESIGN_SYSTEM.md) antes de criar ou modificar componentes.

## 📦 Componentes Disponíveis

### Screen
Container principal para telas.

### Stack
Layout vertical com espaçamento configurável.

### Text
Texto com variantes (body, heading, caption).

### Button
Botão com variantes (primary, secondary).

## 🚀 Uso

```tsx
import { Screen, Stack, Text, Button } from '@gonjiu/ui';

export function MyScreen() {
  return (
    <Screen>
      <Stack gap={16}>
        <Text variant="heading">Título</Text>
        <Text>Conteúdo</Text>
        <Button title="Ação" onPress={() => {}} />
      </Stack>
    </Screen>
  );
}
```

## 📚 Referências

- [Base Web Documentation](https://baseweb.design/)
- [Design System Guide](../../docs/DESIGN_SYSTEM.md)
- [Uber Design Principles](https://www.uber.com/newsroom/design-principles/)

## 🔄 Desenvolvimento

```bash
# Build
pnpm build

# Watch mode
pnpm dev

# Lint
pnpm lint

# Type check
pnpm typecheck
```

## ✅ Checklist ao Criar Componente

- [ ] Consultar documentação equivalente do Base Web
- [ ] Seguir tokens de design (cores, tipografia, espaçamento)
- [ ] Implementar acessibilidade (como Base Web)
- [ ] Documentar props e exemplos
- [ ] Testar em diferentes tamanhos de tela
- [ ] Garantir performance adequada

