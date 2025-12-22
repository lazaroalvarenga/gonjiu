# Configuração do Resend para Envio de Emails

Este documento explica como configurar o Resend para envio de emails transacionais no Gonjiu.

## 📋 Pré-requisitos

1. Conta criada na [Resend](https://resend.com)
2. API Key gerada na Resend
3. Domínio verificado na Resend (ou usar domínio de teste)

## 🔑 Configuração da API Key

### 1. Obter API Key

1. Acesse [Resend Dashboard](https://resend.com/api-keys)
2. Clique em "Create API Key"
3. Escolha permissões:
   - **Acesso de envio** (recomendado para produção)
   - **Acesso total** (apenas para desenvolvimento)
4. Copie a API Key gerada

### 2. Configurar Variáveis de Ambiente

Adicione as seguintes variáveis no arquivo `.env.local` da API:

```bash
# Resend API Key
RESEND_API_KEY=re_2dyxqrqZ_LFDWCrpTNEedBpUD6cmN5ZHh

# Email sender (deve ser um email verificado na Resend)
# Para desenvolvimento, você pode usar: onboarding@resend.dev
EMAIL_FROM=noreply@gonjiu.app

# URL do app (para links nos emails)
APP_URL=http://localhost:8081
```

### 3. Verificar Domínio/Email

#### Opção 1: Usar Email de Teste (Desenvolvimento)
Para desenvolvimento, você pode usar o email de teste da Resend:
```bash
EMAIL_FROM=onboarding@resend.dev
```

Este email funciona automaticamente sem verificação.

#### Opção 2: Verificar Domínio (Produção)
1. Acesse [Resend Domains](https://resend.com/domains)
2. Adicione seu domínio (ex: `gonjiu.app`)
3. Configure os registros DNS conforme instruções
4. Aguarde a verificação
5. Use emails do domínio verificado:
   ```bash
   EMAIL_FROM=noreply@gonjiu.app
   ```

## 📧 Templates de Email

O sistema envia dois tipos de emails:

### 1. Email de Criação de Senha
- **Quando**: Usuário existe mas não tem senha
- **Função**: `sendPasswordSetupEmail()`
- **Template**: HTML responsivo com botão de ação

### 2. Email de Recuperação de Senha
- **Quando**: Usuário solicita redefinição de senha
- **Função**: `sendPasswordResetEmail()`
- **Template**: HTML responsivo com botão de ação

## 🔒 Segurança

### Boas Práticas

1. **Nunca commite a API Key**
   - Use `.env.local` (já está no `.gitignore`)
   - Nunca compartilhe a key publicamente

2. **Use Permissões Mínimas**
   - Em produção, use apenas "Acesso de envio"
   - Não use "Acesso total" em produção

3. **Rate Limiting**
   - Resend tem rate limits automáticos
   - Considere implementar rate limiting adicional na API

4. **Validação de Email**
   - Sempre valide emails antes de enviar
   - Use Zod schemas para validação

## 🧪 Testando

### Desenvolvimento Local

1. Configure as variáveis de ambiente
2. Inicie a API:
   ```bash
   cd apps/api
   pnpm dev
   ```

3. Teste o endpoint:
   ```bash
   curl -X POST http://localhost:3001/auth/send-password-setup \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com"}'
   ```

4. Verifique os logs da API para confirmar o envio
5. Verifique a caixa de entrada do email (ou spam)

### Verificar Logs do Resend

1. Acesse [Resend Dashboard](https://resend.com/emails)
2. Veja todos os emails enviados
3. Verifique status (delivered, bounced, etc.)

## 📊 Monitoramento

### Métricas Importantes

- **Taxa de entrega**: Emails entregues / Total enviados
- **Taxa de bounce**: Emails rejeitados
- **Taxa de abertura**: Emails abertos (requer tracking)
- **Taxa de clique**: Links clicados (requer tracking)

### Alertas Recomendados

- Taxa de bounce > 5%
- Taxa de entrega < 95%
- Erros de API recorrentes

## 🐛 Troubleshooting

### Erro: "Email service not configured"
- **Causa**: `RESEND_API_KEY` não está definida
- **Solução**: Verifique se a variável está no `.env.local`

### Erro: "Invalid API key"
- **Causa**: API Key incorreta ou expirada
- **Solução**: Gere uma nova key na Resend

### Erro: "Domain not verified"
- **Causa**: Domínio não verificado na Resend
- **Solução**: Use `onboarding@resend.dev` para testes ou verifique o domínio

### Emails não chegam
- Verifique a pasta de spam
- Verifique os logs do Resend
- Verifique se o email está correto
- Verifique se o domínio está verificado

## 📚 Recursos

- [Resend Documentation](https://resend.com/docs)
- [Resend API Reference](https://resend.com/docs/api-reference)
- [Resend Dashboard](https://resend.com/dashboard)

## 🔄 Próximos Passos

- [ ] Implementar tracking de abertura/clique
- [ ] Adicionar templates personalizados por escola
- [ ] Implementar rate limiting adicional
- [ ] Adicionar logs estruturados
- [ ] Configurar webhooks do Resend para eventos

---

**Última atualização**: 2025-12-20

