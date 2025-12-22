# Análise da Tela de Login com Senha da Uber

Análise do design da tela de login com senha da Uber e aplicação dos padrões no projeto Gonjiu.

**Data**: 2025-12-20  
**Referência**: Tela de login com senha da Uber (mobile)

---

## 🎨 Elementos do Design da Uber

### 1. Header/Mensagem de Boas-Vindas
- **Texto**: "Obrigado por retornar. Faça login para continuar."
- **Características**:
  - Mensagem acolhedora e pessoal
  - Agradece o retorno do usuário
  - Explica o propósito da tela
  - Posicionado no topo, antes do campo de senha

### 2. Campo de Senha
- **Placeholder**: "Insira sua senha"
- **Características**:
  - Campo de entrada padrão (cinza claro)
  - Ícone de olho à direita para mostrar/ocultar senha
  - Foco automático no campo
  - Design limpo e minimalista

### 3. Botão "Esqueci minha senha"
- **Estilo**: Botão pill/cápsula cinza claro
- **Características**:
  - Formato arredondado (pill shape)
  - Background cinza claro (#E8E8E8 ou similar)
  - Texto centralizado
  - Não é um link, é um botão clicável
  - Posicionado logo abaixo do campo de senha

### 4. Botão "Mais opções"
- **Estilo**: Botão pill/cápsula cinza claro (igual ao anterior)
- **Características**:
  - Mesmo estilo do "Esqueci minha senha"
  - Oferece alternativas de login
  - Posicionado abaixo do "Esqueci minha senha"

### 5. Botões de Navegação

#### Botão Voltar (Esquerda)
- **Estilo**: Botão circular cinza claro
- **Características**:
  - Formato circular
  - Ícone de seta para esquerda (←)
  - Background cinza claro
  - Posicionado no canto inferior esquerdo
  - Tamanho confortável para toque

#### Botão Avançar (Direita)
- **Estilo**: Botão pill horizontal cinza claro
- **Características**:
  - Formato horizontal alongado (pill)
  - Texto "Avançar" com seta para direita (→)
  - Background cinza claro
  - Posicionado no canto inferior direito
  - Mais largo que o botão voltar

---

## 📐 Padrões de Layout

### Hierarquia Visual
1. **Mensagem de boas-vindas** (topo)
2. **Campo de senha** (centro)
3. **Botões de ação secundária** (abaixo do campo)
4. **Botões de navegação** (rodapé fixo)

### Espaçamento
- Espaçamento generoso entre elementos
- Campo de senha centralizado verticalmente
- Botões de navegação fixos no rodapé

### Cores
- Background: Branco (#FFFFFF)
- Campos: Cinza muito claro (#F3F3F3)
- Botões secundários: Cinza claro (#E8E8E8)
- Texto: Preto (#000000)
- Texto secundário: Cinza médio (#6B7280)

---

## 🔄 Fluxo de Experiência

### Caso 1: Usuário com Senha
1. Usuário digita email na tela anterior
2. Sistema verifica que usuário existe e tem senha
3. Redireciona para tela de senha
4. Usuário vê mensagem de boas-vindas
5. Usuário digita senha
6. Usuário pode:
   - Clicar em "Avançar" para fazer login
   - Clicar em "Esqueci minha senha" para recuperar
   - Clicar em "Mais opções" para alternativas
   - Clicar em "Voltar" para voltar

### Caso 2: Usuário sem Senha
1. Usuário digita email na tela anterior
2. Sistema verifica que usuário existe mas não tem senha
3. Redireciona para tela de "Primeiro Acesso"
4. Usuário cria senha pela primeira vez

---

## ✅ Melhorias a Aplicar

### 1. Mensagem de Boas-Vindas
- [ ] Adicionar header com mensagem acolhedora
- [ ] Usar texto: "Obrigado por retornar. Faça login para continuar."
- [ ] Estilo: Fonte média, cor preta, espaçamento adequado

### 2. Campo de Senha
- [ ] Manter placeholder: "Insira sua senha"
- [ ] Garantir que ícone de olho está visível e funcional
- [ ] Auto-focus no campo

### 3. Botões Secundários
- [ ] Transformar "Esqueceu a senha?" em botão pill
- [ ] Adicionar botão "Mais opções" (pill)
- [ ] Estilo: Background cinza claro, formato arredondado
- [ ] Espaçamento adequado entre botões

### 4. Botões de Navegação
- [ ] Botão voltar: Circular com seta (←)
- [ ] Botão avançar: Pill horizontal com texto "Avançar" e seta (→)
- [ ] Posicionar no rodapé (fixo ou sticky)
- [ ] Background cinza claro

### 5. Layout Geral
- [ ] Simplificar título (remover "Digite sua senha para")
- [ ] Mostrar email de forma mais discreta
- [ ] Centralizar conteúdo verticalmente
- [ ] Espaçamento generoso

---

## 🎯 Comparação: Atual vs. Uber

| Elemento | Atual | Uber | Ação |
|----------|-------|------|------|
| Mensagem boas-vindas | ❌ Não tem | ✅ "Obrigado por retornar..." | ➕ Adicionar |
| Título | "Digite sua senha para" | Mais direto | 🔄 Simplificar |
| Email | Mostrado no título | Mais discreto | 🔄 Melhorar |
| Esqueci senha | Link texto | Botão pill | 🔄 Transformar |
| Mais opções | ❌ Não tem | ✅ Botão pill | ➕ Adicionar |
| Botão voltar | Texto "←" | Botão circular | 🔄 Melhorar |
| Botão entrar | "Entrar" | "Avançar" + seta | 🔄 Melhorar |
| Layout | Centralizado | Mais espaçado | 🔄 Ajustar |

---

## 📝 Notas de Implementação

### Componentes Necessários
1. **Botão Pill Secundário**: Novo componente ou variante do Button
2. **Botão Circular**: Para navegação
3. **Botão Pill com Seta**: Para avançar

### Estados
- Campo vazio: Botão avançar desabilitado
- Campo preenchido: Botão avançar habilitado
- Erro: Mostrar mensagem abaixo do campo

### Acessibilidade
- Labels adequados para screen readers
- Áreas de toque mínimas (44x44px)
- Contraste adequado

---

## 🔗 Referências

- **Base Web**: https://baseweb.design/components/button/
- **Uber Design Principles**: https://www.uber.com/newsroom/design-principles/
- **Padrões do Projeto**: `docs/COMPONENT_PATTERNS_ANALYSIS.md`

---

**Última atualização**: 2025-12-20

