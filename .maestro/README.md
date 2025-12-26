# 🧪 Testes E2E com Maestro

## Instalação

```bash
# Instalar Maestro
curl -Ls "https://get.maestro.mobile.dev" | bash

# Ou via Homebrew (macOS)
brew tap mobile-dev-inc/tap
brew install maestro
```

## Executar Testes

```bash
# Executar todos os testes
maestro test .maestro/flows/

# Executar teste específico
maestro test .maestro/flows/student-flow.yaml

# Executar com relatório
maestro test .maestro/flows/ --format junit --output results.xml
```

## Estrutura

```
.maestro/
├── flows/
│   ├── student-flow.yaml      # Fluxo completo como aluno
│   ├── admin-flow.yaml        # Fluxo completo como admin
│   ├── guardian-flow.yaml     # Fluxo completo como guardian
│   └── professor-flow.yaml    # Fluxo completo como professor
└── README.md
```

## Configuração

Antes de executar, você precisa:

1. **Build do app:**
   ```bash
   cd apps/mobile
   pnpm build
   ```

2. **Instalar app no dispositivo/emulador:**
   ```bash
   # iOS
   pnpm ios

   # Android
   pnpm android
   ```

3. **Ajustar emails e OTPs** nos arquivos YAML conforme seus dados de teste

## Documentação

- [Maestro Docs](https://maestro.mobile.dev/)
- [Maestro Examples](https://maestro.mobile.dev/examples)

