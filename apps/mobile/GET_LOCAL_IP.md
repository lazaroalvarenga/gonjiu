# Como encontrar seu IP local

## macOS
```bash
ipconfig getifaddr en0
```

## Linux
```bash
hostname -I | awk '{print $1}'
```

Ou:
```bash
ip addr show | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | cut -d/ -f1
```

## Windows
```bash
ipconfig
```
Procure por "IPv4 Address" na interface ativa (geralmente Wi-Fi ou Ethernet)

## Exemplo de configuração

Após encontrar seu IP (exemplo: `192.168.1.100`), configure no `.env.local`:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.100:3001
```

**Importante**: Certifique-se de que:
1. Seu computador e dispositivo estão na mesma rede Wi-Fi
2. O firewall não está bloqueando a porta 3001
3. A API está rodando (`pnpm --filter api dev`)
