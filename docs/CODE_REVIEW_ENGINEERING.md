# Code Review - Engineering Perspective
## Foco: Reusabilidade, Manutenabilidade e Saúde do Código

**Data:** 2024  
**Revisor:** Principal Engineer  
**Escopo:** Análise completa do projeto Gonjiu

---

## 📋 Sumário Executivo

### Pontos Fortes ✅
- Estrutura de monorepo bem organizada
- Separação clara de responsabilidades (apps/packages)
- TypeScript em todo o projeto
- Uso de Zod para validação
- Componentes UI centralizados em `@gonjiu/ui`

### Áreas de Melhoria ⚠️
- Duplicação de código em hooks
- Inconsistências em padrões de API
- Falta de abstrações reutilizáveis
- Gerenciamento de estado fragmentado
- Falta de testes automatizados

---

## 🔍 Análise Detalhada

### 1. Estrutura e Organização

#### ✅ Pontos Positivos
- **Monorepo bem estruturado**: Separação clara entre `apps/` e `packages/`
- **Packages compartilhados**: `@gonjiu/types`, `@gonjiu/ui`, `@gonjiu/supabase`
- **Rotas organizadas**: Expo Router com grupos por perfil `(student)`, `(admin)`, etc.

#### ⚠️ Problemas Identificados

**1.1 Duplicação de Lógica em Hooks**
```
apps/mobile/hooks/
  ├── useCheckIns.tsx          # Student check-ins
  ├── useAllCheckIns.tsx       # Admin/Professor check-ins
  ├── useGuardianCheckIns.tsx  # Guardian check-ins
  └── useInvoices.tsx          # Student invoices
  └── useAdminInvoices.tsx     # Admin invoices
  └── useGuardianInvoices.tsx  # Guardian invoices
```

**Problema:** Muita duplicação de lógica entre hooks similares.

**Solução Recomendada:**
```typescript
// Criar hook genérico base
// apps/mobile/hooks/useResource.tsx
export function useResource<T>(
  endpoint: string,
  options?: {
    filters?: Record<string, any>;
    enabled?: boolean;
    transform?: (data: any) => T;
  }
) {
  // Lógica compartilhada
}

// Hooks específicos usam o base
export function useCheckIns(profileId?: string) {
  return useResource<CheckIn[]>('/check-ins', {
    filters: profileId ? { profile_id: profileId } : undefined,
  });
}
```

**1.2 Componentes Duplicados**
- `TimelineItem`, `TimelineList` em `apps/mobile/components/` poderiam estar em `@gonjiu/ui`
- Lógica de formatação de datas/valores espalhada

**Solução:** Mover componentes reutilizáveis para `@gonjiu/ui` e criar utilitários compartilhados.

---

### 2. Reusabilidade

#### ⚠️ Problemas Críticos

**2.1 Padrão de API Inconsistente**

**Problema:** Diferentes padrões de chamadas de API:

```typescript
// Padrão 1: apiRequest direto
const response = await apiRequest<ClassOccurrence[]>(...);

// Padrão 2: Hook customizado
const { checkIns, loading } = useCheckIns();

// Padrão 3: Fetch direto com AsyncStorage
const sessionData = await AsyncStorage.getItem('@gonjiu:session');
const response = await fetch(...);
```

**Solução Recomendada:**
```typescript
// Criar camada de abstração unificada
// apps/mobile/src/services/api/
//   ├── checkIns.ts
//   ├── invoices.ts
//   ├── classes.ts
//   └── index.ts

// Exemplo:
export const checkInsService = {
  list: (filters?: CheckInFilters) => 
    apiRequest<CheckIn[]>('/check-ins', { 
      method: 'GET',
      params: filters 
    }),
  create: (data: CreateCheckIn) => 
    apiRequest<CheckIn>('/check-ins', {
      method: 'POST',
      body: data
    }),
};

// Hooks usam os services
export function useCheckIns(filters?: CheckInFilters) {
  return useQuery({
    queryKey: ['check-ins', filters],
    queryFn: () => checkInsService.list(filters),
  });
}
```

**2.2 Lógica de Formatação Duplicada**

**Problema:** Formatação de datas, moedas, telefones repetida em múltiplos arquivos.

**Solução:**
```typescript
// packages/ui/src/utils/formatters.ts
export const formatters = {
  currency: (amount: number, currency = 'BRL') => 
    new Intl.NumberFormat('pt-BR', { 
      style: 'currency', 
      currency 
    }).format(amount / 100),
  
  date: (date: string | Date, format: 'short' | 'long' = 'short') => {
    // Implementação centralizada
  },
  
  phone: (phone: string) => {
    // Implementação centralizada
  },
};
```

**2.3 Estados de Loading/Error Duplicados**

**Problema:** Cada hook gerencia seu próprio estado de loading/error.

**Solução:** Usar React Query ou criar hook base:
```typescript
// apps/mobile/hooks/useAsyncResource.tsx
export function useAsyncResource<T>(
  fetcher: () => Promise<T>,
  deps: any[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Lógica compartilhada
  }, deps);

  return { data, loading, error, refetch };
}
```

---

### 3. Manutenabilidade

#### ⚠️ Problemas Identificados

**3.1 Magic Strings e Numbers**

**Problema:**
```typescript
// apps/mobile/app/(admin)/dashboard.tsx
endDate.setHours(23, 59, 59, 999); // Magic numbers
if (subscription.status === 'active') { // Magic string
```

**Solução:**
```typescript
// packages/types/src/constants.ts
export const TIME_CONSTANTS = {
  END_OF_DAY_HOURS: 23,
  END_OF_DAY_MINUTES: 59,
  END_OF_DAY_SECONDS: 59,
  END_OF_DAY_MS: 999,
} as const;

export const SUBSCRIPTION_STATUS = {
  ACTIVE: 'active',
  PAST_DUE: 'past_due',
  CANCELED: 'canceled',
  UNPAID: 'unpaid',
} as const;
```

**3.2 Configuração Hardcoded**

**Problema:**
```typescript
// apps/mobile/src/utils/apiClient.ts
const DEFAULT_TIMEOUT = 15000; // Hardcoded
const API_URL = getApiUrl(); // Pode falhar silenciosamente
```

**Solução:**
```typescript
// apps/mobile/src/config/api.ts
export const API_CONFIG = {
  TIMEOUT: {
    DEFAULT: 15000,
    UPLOAD: 60000,
    DOWNLOAD: 30000,
  },
  RETRY: {
    MAX_ATTEMPTS: 3,
    DELAY: 1000,
  },
} as const;
```

**3.3 Falta de Validação de Tipos em Runtime**

**Problema:** Tipos TypeScript não garantem validação em runtime.

**Solução:** Usar Zod schemas já existentes em `@gonjiu/types`:
```typescript
// Sempre validar dados da API
const response = await apiRequest('/endpoint');
const validatedData = SomeSchema.parse(response.data);
```

---

### 4. Saúde do Código

#### ⚠️ Code Smells Identificados

**4.1 Uso Excessivo de `any`**

**Problema:**
```typescript
// Encontrado em vários lugares
router.push(route as any);
const error: any = err;
```

**Solução:**
```typescript
// Criar tipos específicos
type AppRoute = `/(${'student'|'admin'|'professor'|'guardian'})/${string}`;
router.push(route as AppRoute);

// Tipar erros
interface ApiError {
  message: string;
  code?: string;
  status?: number;
}
```

**4.2 Console.log em Produção**

**Problema:** Muitos `console.log`, `console.error` espalhados.

**Solução:**
```typescript
// apps/mobile/src/utils/logger.ts
const isDev = __DEV__;

export const logger = {
  log: (...args: any[]) => isDev && console.log(...args),
  error: (...args: any[]) => console.error(...args), // Sempre logar erros
  warn: (...args: any[]) => isDev && console.warn(...args),
};
```

**4.3 TODOs Não Rastreados**

**Problema:** Vários TODOs sem priorização ou tracking.

**Solução:** Criar issues no GitHub ou usar ferramenta de tracking.

**4.4 Falta de Tratamento de Erros Consistente**

**Problema:**
```typescript
// Padrão inconsistente
try {
  // ...
} catch (err: any) {
  console.error('Error:', err); // Apenas loga
  // Não retorna estado de erro
}
```

**Solução:**
```typescript
// Padrão unificado
try {
  // ...
} catch (error) {
  const apiError = error instanceof Error 
    ? error 
    : new Error('Unknown error occurred');
  
  logger.error('Operation failed:', apiError);
  setError(apiError);
  // Opcional: reportar para serviço de monitoramento
}
```

---

### 5. Componentes UI

#### ✅ Pontos Positivos
- Componentes centralizados em `@gonjiu/ui`
- Props bem tipadas
- Documentação JSDoc

#### ⚠️ Problemas

**5.1 Button Component - Backward Compatibility Confusa**

**Problema:**
```typescript
// Button.tsx tem 'kind' mas também exporta ButtonWithVariant com 'variant'
// Isso cria confusão sobre qual usar
```

**Solução:**
```typescript
// Manter apenas 'kind' e criar migration guide
// OU criar alias claro
export function Button(props: ButtonProps) {
  // Suporta tanto 'kind' quanto 'variant' (deprecated)
  const kind = props.kind || (props as any).variant || 'primary';
  // ...
}
```

**5.2 Tokens de Design Hardcoded**

**Problema:**
```typescript
// packages/ui/src/Button.tsx
const TOKENS = {
  contentPrimary: '#000000', // Hardcoded
  // ...
}
```

**Solução:**
```typescript
// packages/ui/src/tokens/index.ts
export const designTokens = {
  colors: {
    content: {
      primary: '#000000',
      secondary: '#6B7280',
      inversePrimary: '#FFFFFF',
      // ...
    },
    // ...
  },
  // ...
} as const;

// Permitir override via ThemeProvider (futuro)
```

---

### 6. Gerenciamento de Estado

#### ⚠️ Problemas

**6.1 Estado Fragmentado**

**Problema:** Estado gerenciado em múltiplos lugares:
- `useAuth` (context)
- `StudentContext` (context)
- Hooks locais com `useState`
- AsyncStorage direto

**Solução Recomendada:**
```typescript
// Considerar React Query para server state
// Manter apenas UI state local e auth state global

// apps/mobile/src/providers/QueryProvider.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

export function QueryProvider({ children }) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000, // 5 minutos
        retry: 2,
      },
    },
  });
  
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
```

---

### 7. Testabilidade

#### ⚠️ Problema Crítico: Falta de Testes

**Situação Atual:**
- Apenas alguns testes em `apps/api/src/__tests__/`
- Nenhum teste em `apps/mobile`
- Nenhum teste em `packages/ui`

**Recomendações:**

**7.1 Estrutura de Testes**
```
apps/mobile/
  ├── __tests__/
  │   ├── components/
  │   ├── hooks/
  │   └── utils/
  └── ...

packages/ui/
  ├── __tests__/
  │   └── Button.test.tsx
  └── ...
```

**7.2 Prioridades de Testes**
1. **Alta:** Utilitários críticos (apiClient, formatters)
2. **Média:** Hooks customizados (useAuth, useCheckIns)
3. **Baixa:** Componentes UI (testes de snapshot)

---

### 8. Performance

#### ⚠️ Problemas Identificados

**8.1 Re-renders Desnecessários**

**Problema:**
```typescript
// apps/mobile/app/(admin)/dashboard.tsx
const todayRange = useMemo(() => {
  // Recalcula toda vez que componente renderiza
}, []); // Mas não tem dependências
```

**Solução:** Usar `useMemo` corretamente ou mover para constante.

**8.2 Falta de Memoização**

**Problema:** Funções criadas em render sem `useCallback`.

**Solução:**
```typescript
const handlePress = useCallback((route: string) => {
  router.push(route);
}, [router]);
```

**8.3 Queries Não Otimizadas**

**Problema:** Múltiplas queries para mesma data.

**Solução:** Implementar cache compartilhado (React Query).

---

## 🎯 Plano de Ação Prioritizado

### Prioridade ALTA (Blocker)

1. **Unificar Padrão de API Calls**
   - Criar camada de services
   - Migrar hooks para usar services
   - **Estimativa:** 2-3 dias

2. **Remover Duplicação de Código**
   - Criar hooks base reutilizáveis
   - Consolidar lógica de formatação
   - **Estimativa:** 3-4 dias

3. **Melhorar Tratamento de Erros**
   - Padronizar error handling
   - Implementar error boundaries
   - **Estimativa:** 1-2 dias

### Prioridade MÉDIA (Importante)

4. **Refatorar Componentes UI**
   - Mover componentes reutilizáveis para `@gonjiu/ui`
   - Criar sistema de tokens de design
   - **Estimativa:** 2-3 dias

5. **Implementar Testes Básicos**
   - Testes de utilitários críticos
   - Testes de hooks principais
   - **Estimativa:** 3-5 dias

6. **Otimizar Performance**
   - Implementar React Query
   - Adicionar memoização onde necessário
   - **Estimativa:** 2-3 dias

### Prioridade BAIXA (Nice to Have)

7. **Melhorar Documentação**
   - Adicionar JSDoc em todas as funções públicas
   - Criar guias de contribuição
   - **Estimativa:** 1-2 dias

8. **Implementar Logging Estruturado**
   - Substituir console.log por logger
   - Integrar com serviço de monitoramento
   - **Estimativa:** 1 dia

---

## 📊 Métricas de Qualidade

### Cobertura de Código
- **Atual:** ~5% (apenas alguns testes em API)
- **Meta:** 60% para utilitários, 40% para componentes

### Complexidade Ciclomática
- **Revisar:** Arquivos com > 15 pontos de complexidade
- **Meta:** Manter < 10 para maioria dos arquivos

### Duplicação
- **Atual:** ~30% de duplicação estimada
- **Meta:** < 10% após refatoração

---

## 🔧 Ferramentas Recomendadas

### Análise de Código
- **SonarQube** ou **CodeClimate** para análise contínua
- **ESLint** com regras customizadas
- **TypeScript strict mode** habilitado

### Testes
- **Jest** + **React Testing Library** (já configurado)
- **Detox** para testes E2E (futuro)

### Monitoramento
- **Sentry** para error tracking
- **Analytics** para performance

---

## 📝 Conclusão

O projeto tem uma **base sólida** com boa estrutura e TypeScript, mas precisa de **refatoração focada em reusabilidade e manutenibilidade**. As principais áreas de melhoria são:

1. **Consolidação de padrões** (API, formatação, erros)
2. **Redução de duplicação** (hooks, componentes, lógica)
3. **Melhoria de testabilidade** (estrutura, cobertura)
4. **Otimização de performance** (cache, memoização)

**Próximos Passos Imediatos:**
1. Criar camada de services para API
2. Consolidar hooks duplicados
3. Implementar testes básicos para utilitários críticos

---

**Última Atualização:** 2024  
**Próxima Revisão:** Após implementação das prioridades ALTAS

