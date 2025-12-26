# 🕐 O que fazer enquanto espera o Apple Developer Program

**Status:** Aguardando ativação (até 48h)  
**Data:** Janeiro 2025

---

## ✅ Prioridade Alta (Testar o que já funciona)

### 1. Testar Push Notifications na Web (30min) ⭐ Recomendado

**Já está configurado!** O `expo-notifications` funciona na web também (usa Web Push API):

```bash
# 1. Rodar o app na web
cd /Users/lazaro/codes/gonjiu
pnpm dev:mobile
# Pressione 'w' para abrir no navegador
# Ou: pnpm dev:web

# 2. No navegador, fazer login
# 3. Permitir notificações quando o navegador pedir
# 4. O app vai registrar o token automaticamente
# 5. Enviar push de teste via API:

curl -X POST http://localhost:3001/notifications/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{
    "type": "test",
    "userId": "ID_DO_USUARIO",
    "title": "Teste Push Web",
    "body": "Funcionou na web! 🎉",
    "data": {}
  }'
```

**O que verificar:**
- [ ] Token é registrado no banco
- [ ] Push chega no navegador
- [ ] Notificação aparece (mesmo com aba fechada, se permitido)
- [ ] Ao clicar, abre/foca o app corretamente

**Nota:** Funciona em Chrome, Firefox, Edge. No Safari (macOS/iOS) precisa de PWA instalado.

---

### 1b. Testar Push Notifications no Android (se tiver dispositivo/emulador)

**Já está configurado!** Você pode testar agora mesmo:

```bash
# 1. Rodar o app no Android
cd /Users/lazaro/codes/gonjiu
pnpm dev:mobile
# Pressione 'a' para Android

# 2. No app, fazer login
# 3. O app vai registrar o token automaticamente
# 4. Enviar push de teste via API (mesmo comando acima)
```

**O que verificar:**
- [ ] Token é registrado no banco
- [ ] Push chega no dispositivo
- [ ] Notificação aparece na barra
- [ ] Ao tocar, abre o app corretamente

---

### 2. Testes E2E com Maestro (2-3h) ⚠️ Precisa dispositivo/emulador

**Já tem os flows criados!** Mas Maestro só funciona em dispositivos/emuladores, não na web.

**Se tiver Android/iOS Simulator:**
```bash
# 1. Verificar se Maestro está instalado
maestro --version

# Se não tiver:
curl -Ls "https://get.maestro.mobile.dev" | bash

# 2. Rodar app no dispositivo/emulador
cd apps/mobile
pnpm android  # ou pnpm ios

# 3. Executar testes E2E
cd /Users/lazaro/codes/gonjiu
maestro test .maestro/flows/
```

**Se não tiver dispositivo:** Pule esta etapa e vá para a próxima.

**Flows disponíveis:**
- [ ] `student-flow.yaml` - Fluxo completo como aluno
- [ ] `admin-flow.yaml` - Fluxo completo como admin
- [ ] `guardian-flow.yaml` - Fluxo completo como guardian
- [ ] `professor-flow.yaml` - Fluxo completo como professor

**O que fazer:**
1. Ajustar emails/senhas nos YAMLs conforme seus dados de teste
2. Executar cada flow
3. Corrigir bugs encontrados
4. Adicionar mais cenários se necessário

---

### 3. Expandir Testes da API (2-4h)

**Já tem alguns testes!** Pode expandir:

```bash
cd apps/api
pnpm test
```

**Testes existentes:**
- ✅ `auth.test.ts` - Autenticação
- ✅ `check-ins.test.ts` - Check-ins
- ✅ `invoices.test.ts` - Faturas
- ✅ `reports.test.ts` - Relatórios

**O que adicionar:**
- [ ] Testes para rotas de `classes` (CRUD completo)
- [ ] Testes para rotas de `profiles` (CRUD completo)
- [ ] Testes para rotas de `class-occurrences`
- [ ] Testes para rotas de `graduations`
- [ ] Testes para rotas de `notifications`
- [ ] Testes de permissões (professor vs admin)
- [ ] Testes de validação (Zod schemas)

**Exemplo de teste a adicionar:**

```typescript
// apps/api/src/__tests__/routes/classes.test.ts
describe('POST /classes', () => {
  it('should create a class as admin', async () => {
    // ...
  });

  it('should create a class as professor', async () => {
    // ...
  });

  it('should not allow student to create class', async () => {
    // ...
  });
});
```

---

## 🎨 Prioridade Média (Melhorias)

### 4. Testar Fluxos Completos Manualmente (2-3h)

**Criar usuários de teste e rodar cada fluxo:**

#### Fluxo Aluno
- [ ] Login
- [ ] Ver home (aulas da semana)
- [ ] Fazer check-in
- [ ] Ver faturas
- [ ] Ver progresso
- [ ] Editar perfil

#### Fluxo Admin
- [ ] Login
- [ ] Ver dashboard
- [ ] Criar aluno
- [ ] Criar aula
- [ ] Criar plano/preço
- [ ] Quitar fatura
- [ ] Ver relatórios

#### Fluxo Professor
- [ ] Login
- [ ] Ver dashboard (sem dados financeiros)
- [ ] Criar aluno
- [ ] Editar aula
- [ ] Ver check-ins
- [ ] Ver relatórios (sem dados financeiros)

#### Fluxo Guardian
- [ ] Login
- [ ] Selecionar aluno
- [ ] Ver faturas do aluno
- [ ] Ver progresso do aluno

**O que fazer:**
- Anotar bugs encontrados
- Anotar melhorias de UX
- Verificar se todas as telas estão funcionando

---

### 5. Melhorias de UI/UX (3-4h)

**Revisar telas e melhorar:**

- [ ] **Loading states** - Todas as telas têm loading adequado?
- [ ] **Error states** - Mensagens de erro são claras?
- [ ] **Empty states** - Telas vazias têm mensagens úteis?
- [ ] **Feedback visual** - Ações têm feedback (toast, alert)?
- [ ] **Navegação** - É intuitiva? Fácil voltar?
- [ ] **Formulários** - Validação em tempo real?
- [ ] **Acessibilidade** - Labels, contrastes adequados?

**Exemplos de melhorias:**
- Adicionar skeleton loaders
- Melhorar mensagens de erro
- Adicionar confirmações para ações destrutivas
- Melhorar feedback de sucesso

---

### 6. Verificar e Corrigir Bugs (2-3h)

**Rodar o app e procurar por:**

- [ ] Crashes
- [ ] Erros no console
- [ ] Telas que não carregam
- [ ] Botões que não funcionam
- [ ] Dados que não aparecem
- [ ] Navegação quebrada

**Ferramentas:**
- React Native Debugger
- Flipper
- Logs do console
- Logs do Supabase

---

## 📚 Prioridade Baixa (Documentação e Preparação)

### 7. Atualizar Documentação (1-2h)

- [ ] Atualizar `IMPLEMENTATION_STATUS.md` com o que foi feito
- [ ] Documentar novos hooks/componentes criados
- [ ] Adicionar screenshots das telas principais
- [ ] Criar guia de deploy
- [ ] Documentar variáveis de ambiente necessárias

---

### 8. Preparar para iOS (Quando ativar)

**Quando receber email de confirmação:**

1. **Configurar credenciais iOS:**
   ```bash
   cd apps/mobile
   eas credentials -p ios
   ```

2. **Testar push notifications iOS:**
   - Build de desenvolvimento
   - Testar no dispositivo físico
   - Verificar se APNs está funcionando

3. **Testar E2E no iOS:**
   ```bash
   maestro test .maestro/flows/ --platform ios
   ```

---

## 🎯 Recomendação de Ordem

**Hoje (4-6h):**
1. ✅ Testar push notifications na web (30min) ⭐ Comece aqui!
2. ✅ Expandir testes da API (3-4h) ⭐ Muito valioso
3. ✅ Testar fluxos completos manualmente na web (2-3h)

**Amanhã (4-6h):**
4. ✅ Melhorias de UI/UX (3-4h)
5. ✅ Verificar e corrigir bugs (2-3h)

**Depois (quando tiver tempo):**
6. ✅ Testes E2E Maestro (se conseguir emulador/dispositivo)
7. ✅ Atualizar documentação

---

## 📝 Checklist Rápido

- [ ] Push notifications web funcionando ⭐
- [ ] Testes da API expandidos ⭐
- [ ] Fluxos manuais testados na web
- [ ] UI/UX melhorada
- [ ] Bugs corrigidos
- [ ] Documentação atualizada
- [ ] Preparado para quando iOS ativar
- [ ] (Opcional) Testes E2E Maestro (se tiver dispositivo)

---

**Última atualização:** Janeiro 2025

