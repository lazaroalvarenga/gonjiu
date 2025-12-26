# Navigation Component - Guia de Uso

## Visão Geral

O componente `Navigation` é um componente genérico de navegação horizontal que pode ser usado em todos os perfis (Student, Guardian, Professor, Admin). Ele pode receber o `role` do usuário para gerar automaticamente os itens de navegação, ou receber um array customizado de itens.

## Localização

- **Pacote**: `@gonjiu/ui`
- **Arquivo**: `packages/ui/src/Navigation.tsx`

## Props

### NavigationProps

```typescript
interface NavigationProps {
  /**
   * User role - determines which navigation items to show
   * If provided, items will be auto-generated based on role
   */
  role?: Role; // 'student' | 'guardian' | 'professor' | 'admin'

  /**
   * Custom navigation items array
   * If provided, role will be ignored
   */
  items?: NavigationItem[];

  /**
   * Callback when an item is pressed
   * Receives the route path
   */
  onItemPress?: (route: string) => void;

  /**
   * Custom style for the container
   */
  style?: ViewStyle;
}
```

### NavigationItem

```typescript
interface NavigationItem {
  id: string;           // Unique identifier
  label: string;        // Text to display
  icon: string;         // Ionicons icon name
  route: string;        // Route path to navigate
  badge?: number;       // Optional badge count
}
```

## Uso Básico

### Opção 1: Usando o role (automático)

```tsx
import { Navigation } from '@gonjiu/ui';
import { useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();

  return (
    <Screen>
      {/* ... conteúdo ... */}
      
      <Navigation
        role={user?.role}
        onItemPress={(route) => router.push(route as any)}
      />
    </Screen>
  );
}
```

### Opção 2: Usando array customizado

```tsx
import { Navigation, NavigationItem } from '@gonjiu/ui';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();

  const customItems: NavigationItem[] = [
    {
      id: 'custom-1',
      label: 'Item 1',
      icon: 'calendar-outline',
      route: '/custom/route1',
      badge: 3, // Optional badge
    },
    {
      id: 'custom-2',
      label: 'Item 2',
      icon: 'settings-outline',
      route: '/custom/route2',
    },
  ];

  return (
    <Screen>
      {/* ... conteúdo ... */}
      
      <Navigation
        items={customItems}
        onItemPress={(route) => router.push(route as any)}
      />
    </Screen>
  );
}
```

## Itens Padrão por Perfil

### Student
- Aulas
- Progresso
- Faturas
- Presenças
- Perfil
- Suporte

### Guardian
- Progresso
- Presenças
- Faturas
- Perfil
- Suporte

### Professor
- Aulas
- Hoje
- Alunos
- Suporte

### Admin
- Alunos
- Aulas
- Financeiro
- Faturas
- Instrutores
- Configurações

## Exemplo de Integração

### Student Home

```tsx
import { Navigation } from '@gonjiu/ui';
import { useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';

export default function StudentHomeScreen() {
  const { user } = useAuth();
  const router = useRouter();

  return (
    <Screen>
      {/* ... outros conteúdos ... */}
      
      <Navigation
        role={user?.role}
        onItemPress={(route) => router.push(route as any)}
      />
    </Screen>
  );
}
```

### Admin Dashboard

```tsx
import { Navigation } from '@gonjiu/ui';
import { useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';

export default function AdminDashboardScreen() {
  const { user } = useAuth();
  const router = useRouter();

  return (
    <Screen>
      {/* ... outros conteúdos ... */}
      
      <Navigation
        role={user?.role}
        onItemPress={(route) => router.push(route as any)}
      />
    </Screen>
  );
}
```

## Customização

### Adicionar Badge

```tsx
const items: NavigationItem[] = [
  {
    id: 'invoices',
    label: 'Faturas',
    icon: 'receipt-outline',
    route: '/(student)/invoices',
    badge: 3, // Mostra "3" no badge
  },
];
```

### Estilo Customizado

```tsx
<Navigation
  role={user?.role}
  onItemPress={(route) => router.push(route as any)}
  style={{ marginTop: 24, marginBottom: 16 }}
/>
```

## Design

- **Layout**: Horizontal scroll
- **Background**: Branco (#FFFFFF)
- **Borda**: Cinza claro (#E5E7EB)
- **Ícones**: Ionicons, 20px, cor #111827
- **Texto**: 12px, cor #111827
- **Badge**: Vermelho (#EF4444) quando presente
- **Espaçamento**: 12px entre itens, 16px padding vertical

## Notas

- Se `items` for fornecido, `role` será ignorado
- Se nem `items` nem `role` forem fornecidos, o componente não renderiza nada
- O componente é totalmente controlado - a navegação deve ser gerenciada pelo `onItemPress`
- Os ícones devem ser nomes válidos do Ionicons

