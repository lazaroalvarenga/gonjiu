# Fix: Metro não resolve @react-native-community/netinfo

## Problema
Metro bundler não consegue resolver `@react-native-community/netinfo` em monorepo com pnpm.

## Solução

### 1. Limpar cache do Metro
```bash
cd apps/mobile
rm -rf .expo node_modules/.cache
npx expo start --clear
```

### 2. Verificar instalação
O pacote já está instalado em `apps/mobile/package.json`. Se o problema persistir:

```bash
cd apps/mobile
npx expo install @react-native-community/netinfo
```

### 3. Configuração do Metro
O `metro.config.js` já está configurado com:
- `nodeModulesPaths` apontando para local e workspace root
- `unstable_enableSymlinks` habilitado (se disponível)
- `resolverMainFields` configurado

### 4. Se ainda não funcionar
Tente reinstalar as dependências:

```bash
cd apps/mobile
rm -rf node_modules
pnpm install
npx expo start --clear
```

### 5. Alternativa: Usar expo-network
Se o problema persistir, podemos usar `expo-network` em vez de `@react-native-community/netinfo`:

```bash
npx expo install expo-network
```

## Status Atual
- ✅ Pacote instalado: `@react-native-community/netinfo@11.4.1`
- ✅ Typecheck passando
- ⚠️ Metro precisa ser reiniciado com `--clear` após mudanças

## Próximos Passos
1. Reiniciar Metro com `npx expo start --clear`
2. Se ainda falhar, considerar usar `expo-network` como alternativa

