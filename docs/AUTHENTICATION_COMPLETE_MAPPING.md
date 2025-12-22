# Mapeamento Completo de Autenticação - Regras de Negócio e Casos de Uso

**Data**: 2025-12-20  
**Status**: 🔴 CRÍTICO - Segurança não é opção

---

## 📋 Regras de Negócio Definidas

### Regra 1: Usuário Não Existe
**Quando**: Email não encontrado no sistema  
**Ação**: Mostrar tela informando que precisa estar cadastrado  
**Tela**: `/user-not-found`  
**Mensagem**: "Você precisa estar cadastrado para prosseguir"  
**Opções**: 
- Tentar outro e-mail
- Voltar

**Segurança**:
- ✅ Não revela se email existe ou não (mesma mensagem sempre)
- ✅ Não tenta enviar email
- ✅ Não cria registro fantasma

---

### Regra 2: Usuário Existe mas Não Tem Senha
**Quando**: Email existe mas `has_password = false`  
**Ação**: 
1. Enviar email com link seguro (token)
2. Mostrar tela de confirmação
3. Usuário clica no link → cria senha

**Tela de Confirmação**: `/email-sent`  
**Mensagem**: "Enviamos um link para seu e-mail para criar senha"  
**Tela de Criação**: `/set-password?token=...`  
**Validação**: Token deve ser válido e não expirado

**Segurança**:
- ✅ Token gerado pelo Supabase (seguro, criptografado)
- ✅ Token expira em 1 hora
- ✅ Token single-use (após uso, invalida)
- ✅ Não revela se email existe (sempre mostra mensagem genérica)
- ✅ Validação rigorosa de token antes de aceitar senha

---

### Regra 3: Usuário Existe e Tem Senha
**Quando**: Email existe e `has_password = true`  
**Ação**: Redirecionar para tela de senha  
**Tela**: `/login-password`  
**Comportamento**: Usuário digita senha e faz login

**Segurança**:
- ✅ Validação de credenciais no servidor
- ✅ Rate limiting (TODO)
- ✅ Tokens JWT seguros para sessão

---

## 🔍 Casos de Uso Completos - Mapeamento Detalhado

### UC-AUTH-01: Login com Email Existente e Senha

**Fluxo**:
1. Usuário digita email em `/login`
2. Sistema verifica → `exists: true, has_password: true`
3. Redireciona para `/login-password`
4. Usuário digita senha
5. Sistema valida credenciais
6. Cria sessão
7. Redireciona para home baseado em role

**Validações**:
- ✅ Email válido (formato)
- ✅ Email existe no sistema
- ✅ Usuário tem senha configurada
- ✅ Senha correta
- ✅ Perfil existe e está ativo

**Casos de Erro**:
- Email inválido → Mostrar erro no campo
- Email não existe → Redirecionar para `/user-not-found`
- Senha incorreta → Mostrar erro "Senha incorreta"
- Usuário sem perfil → Erro 500 (não deveria acontecer)
- Token expirado → Redirecionar para login

**Edge Cases**:
- ⚠️ Usuário tem senha mas perfil não existe → Erro
- ⚠️ Múltiplas tentativas de login → Rate limiting (TODO)
- ⚠️ Sessão expirada durante uso → Refresh token

---

### UC-AUTH-02: Login com Email Existente mas Sem Senha

**Fluxo**:
1. Usuário digita email em `/login`
2. Sistema verifica → `exists: true, has_password: false`
3. Sistema envia email com link seguro
4. Redireciona para `/email-sent`
5. Usuário recebe email e clica no link
6. Redireciona para `/set-password?token=...`
7. Usuário cria senha
8. Sistema valida token e cria senha
9. Redireciona para login

**Validações**:
- ✅ Email válido
- ✅ Email existe no sistema
- ✅ Usuário não tem senha
- ✅ Token válido e não expirado
- ✅ Senha atende requisitos (mínimo 6 caracteres)
- ✅ Confirmação de senha coincide

**Casos de Erro**:
- Email inválido → Mostrar erro no campo
- Email não existe → Redirecionar para `/user-not-found` (mas não revela)
- Token inválido → Mostrar erro "Token inválido ou expirado"
- Token expirado → Mostrar erro "Token expirado, solicite novo link"
- Senha muito curta → Mostrar erro no campo
- Senhas não coincidem → Mostrar erro no campo

**Edge Cases**:
- ⚠️ Usuário solicita múltiplos emails → Rate limiting (TODO)
- ⚠️ Token usado duas vezes → Erro "Token já utilizado"
- ⚠️ Email não enviado (erro de serviço) → Sempre mostrar sucesso (segurança)
- ⚠️ Usuário cria senha mas token expira antes → Erro claro

---

### UC-AUTH-03: Email Não Existe

**Fluxo**:
1. Usuário digita email em `/login`
2. Sistema verifica → `exists: false`
3. Redireciona para `/user-not-found`
4. Usuário pode:
   - Tentar outro email → Volta para `/login`
   - Voltar → Volta para `/login`

**Validações**:
- ✅ Email válido (formato)
- ✅ Email não existe no sistema

**Casos de Erro**:
- Email inválido → Mostrar erro no campo (antes de verificar)

**Edge Cases**:
- ⚠️ Enumeração de emails → Rate limiting (TODO)
- ⚠️ Múltiplas tentativas → Bloquear temporariamente (TODO)

---

### UC-AUTH-04: Recuperação de Senha (Esqueci Minha Senha)

**Fluxo**:
1. Usuário está em `/login-password`
2. Clica em "Esqueci minha senha"
3. Sistema envia email com link de recuperação
4. Usuário recebe email e clica no link
5. Redireciona para `/reset-password?token=...` (TODO)
6. Usuário cria nova senha
7. Sistema valida token e atualiza senha
8. Redireciona para login

**Status**: ⚠️ **NÃO IMPLEMENTADO** - Precisa ser criado

**Validações Necessárias**:
- ✅ Email existe e tem senha
- ✅ Token válido e não expirado
- ✅ Nova senha atende requisitos
- ✅ Confirmação de senha coincide

**Edge Cases**:
- ⚠️ Usuário sem senha tenta recuperar → Redirecionar para primeiro acesso
- ⚠️ Token usado múltiplas vezes → Invalidar após uso
- ⚠️ Email não enviado → Sempre mostrar sucesso (segurança)

---

### UC-AUTH-05: Cadastro de Novo Usuário

**Fluxo**:
1. Usuário digita email em `/login`
2. Sistema verifica → `exists: false`
3. Redireciona para `/user-not-found`
4. Usuário clica em "Criar conta" (TODO - precisa adicionar botão)
5. Redireciona para `/signup`
6. Usuário preenche dados (nome, email, senha)
7. Sistema cria usuário e perfil
8. Marca `has_password = true`
9. Cria sessão automaticamente
10. Redireciona para home

**Status**: ⚠️ **PARCIALMENTE IMPLEMENTADO** - Tela existe mas fluxo não está completo

**Validações Necessárias**:
- ✅ Email válido e não cadastrado
- ✅ Nome mínimo 2 caracteres
- ✅ Senha mínimo 6 caracteres
- ✅ Confirmação de senha coincide
- ✅ Aceitar termos de uso

**Edge Cases**:
- ⚠️ Email já cadastrado → Mostrar erro "Email já cadastrado"
- ⚠️ Cadastro parcial (erro após criar auth mas antes de criar perfil) → Rollback necessário
- ⚠️ Múltiplos cadastros do mesmo email → Prevenir

---

### UC-AUTH-06: Login Social (Google/Apple)

**Fluxo**:
1. Usuário clica em "Continuar com Google/Apple"
2. Sistema inicia OAuth flow
3. Usuário autentica com provedor
4. Sistema recebe token
5. Verifica se usuário existe
6. Se não existe → Cria usuário e perfil
7. Se existe → Faz login
8. Cria sessão
9. Redireciona para home

**Status**: ⚠️ **NÃO IMPLEMENTADO** - Apenas botões visuais

**Validações Necessárias**:
- ✅ Token OAuth válido
- ✅ Email do provedor confiável
- ✅ Criar perfil se não existir
- ✅ Vincular conta social ao perfil existente

**Edge Cases**:
- ⚠️ Email do Google/Apple diferente do email cadastrado → Como vincular?
- ⚠️ Usuário já tem conta com email mas usa social → Criar nova ou vincular?
- ⚠️ Múltiplos provedores sociais → Permitir vincular múltiplos?

---

### UC-AUTH-07: Sessão Expira Durante Uso

**Fluxo**:
1. Usuário está logado e usando o app
2. Token de acesso expira
3. Sistema detecta token expirado
4. Tenta refresh com refresh token
5. Se refresh bem-sucedido → Continua uso
6. Se refresh falhar → Redireciona para login

**Status**: ⚠️ **NÃO IMPLEMENTADO** - Precisa implementar refresh automático

**Validações Necessárias**:
- ✅ Refresh token válido
- ✅ Refresh token não expirado
- ✅ Refresh token não revogado

**Edge Cases**:
- ⚠️ Refresh token expirado → Redirecionar para login
- ⚠️ Refresh token revogado → Redirecionar para login
- ⚠️ Múltiplas requisições simultâneas → Evitar múltiplos refreshes

---

### UC-AUTH-08: Logout

**Fluxo**:
1. Usuário clica em logout
2. Sistema invalida sessão no servidor
3. Remove tokens locais
4. Redireciona para `/login`

**Status**: ⚠️ **NÃO IMPLEMENTADO** - Precisa implementar

**Validações Necessárias**:
- ✅ Sessão invalida no servidor
- ✅ Tokens removidos localmente
- ✅ Cache limpo

---

### UC-AUTH-09: Múltiplas Sessões

**Fluxo**:
1. Usuário faz login em dispositivo A
2. Usuário faz login em dispositivo B
3. Ambos dispositivos têm sessão válida
4. Usuário faz logout em dispositivo A
5. Dispositivo B ainda tem sessão válida (ou não?)

**Status**: ⚠️ **NÃO DEFINIDO** - Precisa decidir comportamento

**Opções**:
- **Opção 1**: Logout em um dispositivo não afeta outros (padrão)
- **Opção 2**: Logout em um dispositivo invalida todos (mais seguro)

**Recomendação**: Opção 1 (padrão), mas adicionar opção de "Sair de todos os dispositivos"

---

### UC-AUTH-10: Usuário Admin Cria Aluno (Sem Senha Inicial)

**Fluxo**:
1. Admin cria aluno via dashboard
2. Sistema cria perfil com `has_password = false`
3. Sistema envia email de boas-vindas com link para criar senha
4. Aluno recebe email e clica no link
5. Redireciona para `/set-password?token=...`
6. Aluno cria senha
7. Sistema atualiza `has_password = true`
8. Aluno pode fazer login normalmente

**Status**: ⚠️ **NÃO IMPLEMENTADO** - Precisa implementar no admin

**Validações Necessárias**:
- ✅ Admin autenticado
- ✅ Email válido e não cadastrado
- ✅ Token válido e não expirado
- ✅ Senha atende requisitos

**Edge Cases**:
- ⚠️ Admin cria aluno com email já cadastrado → Erro
- ⚠️ Email não enviado → Logar erro mas não bloquear criação
- ⚠️ Token expira antes do aluno usar → Permitir reenvio

---

## 🚨 Brechas Identificadas

### Brecha 1: Enumeração de Emails
**Problema**: Atacante pode descobrir quais emails estão cadastrados  
**Mitigação Atual**: ✅ Parcial - Sempre retorna mensagem genérica  
**Mitigação Necessária**: ⚠️ Rate limiting (TODO)

**Impacto**: 🔴 ALTO  
**Prioridade**: 🔴 ALTA

---

### Brecha 2: Brute Force de Senha
**Problema**: Atacante pode tentar múltiplas senhas  
**Mitigação Atual**: ❌ Não implementado  
**Mitigação Necessária**: ⚠️ Rate limiting + CAPTCHA após N tentativas

**Impacto**: 🔴 ALTO  
**Prioridade**: 🔴 ALTA

---

### Brecha 3: Token Replay Attack
**Problema**: Token pode ser usado múltiplas vezes  
**Mitigação Atual**: ✅ Parcial - Supabase invalida após uso  
**Mitigação Necessária**: ✅ Verificar se token já foi usado

**Impacto**: 🟡 MÉDIO  
**Prioridade**: 🟡 MÉDIA

---

### Brecha 4: Email Não Enviado (Silent Fail)
**Problema**: Email pode falhar silenciosamente  
**Mitigação Atual**: ✅ Sempre mostra sucesso (segurança)  
**Mitigação Necessária**: ⚠️ Logs e monitoramento

**Impacto**: 🟡 MÉDIO  
**Prioridade**: 🟡 MÉDIA

---

### Brecha 5: Sessão Não Expira Corretamente
**Problema**: Sessão pode ficar válida indefinidamente  
**Mitigação Atual**: ⚠️ Depende do Supabase (padrão 1 hora)  
**Mitigação Necessária**: ⚠️ Refresh token automático + logout após inatividade

**Impacto**: 🟡 MÉDIO  
**Prioridade**: 🟡 MÉDIA

---

### Brecha 6: Cadastro Duplicado
**Problema**: Usuário pode tentar cadastrar email já existente  
**Mitigação Atual**: ⚠️ Verificação no servidor  
**Mitigação Necessária**: ✅ Validação antes de criar

**Impacto**: 🟢 BAIXO  
**Prioridade**: 🟢 BAIXA

---

## 📊 Matriz de Casos de Uso vs Implementação

| Caso de Uso | Status | Tela | API | Segurança | Prioridade |
|-------------|--------|------|-----|-----------|------------|
| UC-AUTH-01: Login com senha | ✅ | ✅ | ✅ | ✅ | ✅ |
| UC-AUTH-02: Login sem senha | ✅ | ✅ | ✅ | ✅ | ✅ |
| UC-AUTH-03: Email não existe | ✅ | ✅ | ✅ | ✅ | ✅ |
| UC-AUTH-04: Recuperação senha | ❌ | ❌ | ❌ | ❌ | 🔴 ALTA |
| UC-AUTH-05: Cadastro novo | ⚠️ | ⚠️ | ⚠️ | ⚠️ | 🔴 ALTA |
| UC-AUTH-06: Login social | ❌ | ❌ | ❌ | ❌ | 🟡 MÉDIA |
| UC-AUTH-07: Refresh token | ❌ | ❌ | ❌ | ❌ | 🟡 MÉDIA |
| UC-AUTH-08: Logout | ❌ | ❌ | ❌ | ❌ | 🟡 MÉDIA |
| UC-AUTH-09: Múltiplas sessões | ❌ | ❌ | ❌ | ❌ | 🟢 BAIXA |
| UC-AUTH-10: Admin cria aluno | ❌ | ❌ | ❌ | ❌ | 🟡 MÉDIA |

**Legenda**:
- ✅ Implementado e seguro
- ⚠️ Parcialmente implementado
- ❌ Não implementado

---

## 🔒 Validações de Segurança Necessárias

### Por Endpoint

#### `/auth/check-email`
- [x] Validação de formato de email
- [x] Não revela se email existe
- [ ] Rate limiting (TODO)
- [ ] Logs seguros (não logar email completo)

#### `/auth/send-password-setup`
- [x] Validação de formato de email
- [x] Sempre retorna sucesso genérico
- [ ] Rate limiting (TODO)
- [ ] Validação de `has_password` antes de enviar
- [ ] Logs seguros

#### `/auth/set-password-with-token`
- [x] Validação de token
- [x] Validação de senha (mínimo 6 caracteres)
- [x] Token single-use
- [ ] Rate limiting (TODO)
- [ ] Validação de força de senha (opcional)

#### `/auth/login`
- [x] Validação de credenciais
- [ ] Rate limiting (TODO)
- [ ] CAPTCHA após N tentativas (TODO)
- [ ] Logs de tentativas falhadas

---

## 🎯 Casos Edge Detalhados

### Edge Case 1: Token Expirado Durante Preenchimento
**Cenário**: Usuário recebe email, espera 2 horas, tenta usar token  
**Comportamento Esperado**: Mostrar erro "Token expirado, solicite novo link"  
**Status**: ✅ Implementado

---

### Edge Case 2: Token Usado Duas Vezes
**Cenário**: Usuário usa token, depois tenta usar novamente  
**Comportamento Esperado**: Erro "Token já utilizado"  
**Status**: ✅ Implementado (Supabase invalida)

---

### Edge Case 3: Email Inválido em Múltiplas Tentativas
**Cenário**: Atacante tenta descobrir emails cadastrados  
**Comportamento Esperado**: Rate limiting após N tentativas  
**Status**: ❌ Não implementado

---

### Edge Case 4: Senha Muito Fraca
**Cenário**: Usuário cria senha "123456"  
**Comportamento Esperado**: Aceitar (mínimo 6 caracteres) ou exigir mais força  
**Status**: ✅ Aceita mínimo 6 caracteres (conforme regra)

---

### Edge Case 5: Email com Caracteres Especiais
**Cenário**: Email com "+" ou caracteres especiais  
**Comportamento Esperado**: Normalizar e tratar corretamente  
**Status**: ✅ Validação de formato funciona

---

### Edge Case 6: Múltiplos Dispositivos Simultâneos
**Cenário**: Usuário faz login em 2 dispositivos ao mesmo tempo  
**Comportamento Esperado**: Ambos funcionam normalmente  
**Status**: ✅ Funciona (padrão Supabase)

---

### Edge Case 7: Logout Durante Requisição
**Cenário**: Usuário faz logout enquanto há requisição pendente  
**Comportamento Esperado**: Cancelar requisição ou tratar erro graciosamente  
**Status**: ⚠️ Não testado

---

### Edge Case 8: Token no Hash vs Query Param
**Cenário**: Token pode vir como `#access_token=...` ou `?token=...`  
**Comportamento Esperado**: Extrair corretamente de ambos  
**Status**: ✅ Implementado

---

### Edge Case 9: Email Case Sensitive
**Cenário**: Usuário digita "Joao@Email.com" vs "joao@email.com"  
**Comportamento Esperado**: Normalizar para lowercase  
**Status**: ✅ Implementado (lowercase no backend)

---

### Edge Case 10: Perfil Sem Usuário Auth
**Cenário**: Perfil existe mas usuário não existe no auth  
**Comportamento Esperado**: Erro ou criar usuário auth  
**Status**: ⚠️ Não tratado explicitamente

---

## 📋 Checklist de Implementação Completo

### Backend (API)
- [x] Endpoint `/auth/check-email` - Não revela informações
- [x] Endpoint `/auth/send-password-setup` - Sempre retorna sucesso
- [x] Endpoint `/auth/set-password-with-token` - Validação rigorosa
- [x] Endpoint `/auth/login` - Validação de credenciais
- [ ] Endpoint `/auth/reset-password` - Recuperação de senha (TODO)
- [ ] Endpoint `/auth/logout` - Invalidar sessão (TODO)
- [ ] Rate limiting em todos os endpoints (TODO)
- [ ] Logs seguros (não logar emails completos) (TODO)
- [ ] Monitoramento de tentativas suspeitas (TODO)

### Frontend (Mobile)
- [x] Tela `/login` - Verificação de email
- [x] Tela `/user-not-found` - Usuário não cadastrado
- [x] Tela `/email-sent` - Confirmação de email
- [x] Tela `/set-password` - Criação de senha com token
- [x] Tela `/login-password` - Login com senha
- [ ] Tela `/reset-password` - Recuperação de senha (TODO)
- [ ] Tela `/signup` - Cadastro completo (TODO - melhorar)
- [ ] Hook `useAuth` - Gerenciamento de sessão (TODO)
- [ ] Refresh token automático (TODO)
- [ ] Logout funcional (TODO)

### Segurança
- [x] Não revelar se email existe
- [x] Tokens seguros (Supabase)
- [x] Validação rigorosa de tokens
- [x] Tokens expiram automaticamente
- [ ] Rate limiting (TODO)
- [ ] CAPTCHA após N tentativas (TODO)
- [ ] Logs seguros (TODO)
- [ ] Monitoramento (TODO)

---

## 🚀 Próximas Ações Críticas

### Prioridade 🔴 ALTA
1. **Rate Limiting**: Implementar em todos os endpoints de auth
2. **Recuperação de Senha**: Implementar fluxo completo
3. **Cadastro**: Completar fluxo de cadastro
4. **Logout**: Implementar logout funcional

### Prioridade 🟡 MÉDIA
1. **Refresh Token**: Implementar refresh automático
2. **Login Social**: Implementar Google/Apple Sign-In
3. **Admin Cria Aluno**: Implementar criação com email de boas-vindas
4. **Múltiplas Sessões**: Definir comportamento

### Prioridade 🟢 BAIXA
1. **Monitoramento**: Implementar alertas
2. **Logs Seguros**: Sanitizar logs
3. **CAPTCHA**: Adicionar após N tentativas

---

## 📚 Referências

- [AUTHENTICATION_SECURITY.md](./AUTHENTICATION_SECURITY.md) - Detalhes de segurança
- [AUTHENTICATION_IMPLEMENTATION_SUMMARY.md](./AUTHENTICATION_IMPLEMENTATION_SUMMARY.md) - Resumo da implementação
- [prd-gonjiu-mvp.md](./prd-gonjiu-mvp.md) - Requisitos do MVP

---

**Última atualização**: 2025-12-20

