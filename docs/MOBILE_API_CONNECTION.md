# Conexão Mobile → API Local

## Problema

Quando você testa o app mobile em um dispositivo físico ou simulador, o `localhost` se refere ao **dispositivo**, não ao computador onde a API está rodando. Isso causa erro "Network request failed".

## Solução

### 1. Encontrar seu IP Local

**macOS:**
```bash
ipconfig getifaddr en0
```

**Linux:**
```bash
hostname -I | awk '{print $1}'
```

**Windows:**
```bash
ipconfig
```
Procure por "IPv4 Address" na interface ativa (geralmente Wi-Fi ou Ethernet)

### 2. Configurar `.env.local` no Mobile

Crie o arquivo `apps/mobile/.env.local`:

```env
# Supabase
EXPO_PUBLIC_SUPABASE_URL=https://sueeuemnhrlawzekbygy.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_HSJLhmTvOry4G4UUZX93rg_lnLMozwq

# API - Use seu IP local (exemplo: 192.168.1.5)
EXPO_PUBLIC_API_URL=http://192.168.1.5:3001
```

⚠️ **Substitua `192.168.1.5` pelo seu IP local real!**

### 3. Garantir que a API Aceita Conexões Externas

A API já está configurada para aceitar conexões de todas as interfaces (`0.0.0.0`), então não precisa fazer nada adicional.

### 4. Verificar Firewall

Certifique-se de que:
- Seu computador e dispositivo estão na **mesma rede Wi-Fi**
- O firewall não está bloqueando a porta 3001
- A API está rodando (`pnpm --filter api dev`)

### 5. Testar Coneexão

Após configurar o `.env.local`:

1. Reinicie o app Expo (parar e iniciar novamente)
2. Tente fazer login
3. Verifique os logs da API para ver se a requisição chegou

## Diferentes Ambientes

### Expo Web (Navegador)
```env
# Pode usar localhost no navegador
EXPO_PUBLIC_API_URL=http://localhost:3001
```

### Dispositivo Físico / Simulador
```env
# Use IP local
EXPO_PUBLIC_API_URL=http://192.168.1.5:3001
```

### Produção
```env
# Use URL de produção
EXPO_PUBLIC_API_URL=https://api.gonjiu.app
```

## Troubleshooting

### "Network request failed"
1. Verifique se o IP está correto
2. Verifique se API está rodando
3. Verifique se estão na mesma rede Wi-Fi
4. Teste se consegue acessar `http://SEU_IP:3001/health` no navegador do dispositivo

### IP mudou
Se seu IP local mudar (mudou de rede Wi-Fi, por exemplo), atualize o `.env.local` e reinicie o Expo.

