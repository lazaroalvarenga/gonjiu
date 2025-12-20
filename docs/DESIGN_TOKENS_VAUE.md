# Análise de Design Tokens - vaℓℓue (Proteção e Benefícios)

**Fonte**: [Behance - vaℓℓue - Proteção e Benefícios](https://www.behance.net/gallery/184037717/vaue-Protecao-e-Beneficios?locale=pt_BR)

**Data da Análise**: 2024

---

## 🎨 Paleta de Cores

### Cores Principais

#### Verde Escuro (Dark Green)
- **Uso**: Background principal, botões primários, texto em cards claros
- **Aplicação**: 
  - Background da seção de fontes
  - Botões "Salvar" e "Link permanente"
  - Texto nos cards verdes claros
  - Botão "Seguir tudo"
- **Características**: Cor dominante, cria contraste com o verde claro

#### Verde Claro (Light Green)
- **Uso**: Cards, background secundário, texto destacado
- **Aplicação**:
  - Cards de apresentação de fontes (Cards 01 e 02)
  - Background da seção intermediária
  - Texto "vallue" em destaque
  - Flags/ribbons numerados nos cards
- **Características**: Cor complementar, cria harmonia com o verde escuro

### Hierarquia de Cores

```
Primária (Dark Green)
├── Backgrounds principais
├── Botões de ação
└── Texto em superfícies claras

Secundária (Light Green)
├── Cards e containers
├── Backgrounds alternativos
└── Elementos de destaque

Neutras
├── Branco: Texto em botões escuros, ícones
├── Cinza escuro: Pop-ups, overlays
└── Azul: Botões de interação (Curtir)
```

---

## 📝 Tipografia

### Fonte Principal: Poppins Semibold

**Características:**
- **Família**: Poppins
- **Peso**: Semibold (600)
- **Uso**: Títulos, marca "vallue", elementos principais
- **Aplicação**:
  - Nome da marca "vallue" (grande destaque)
  - Títulos de seções
  - Headings principais

**Exemplo de Uso:**
```
"vallue" - Grande destaque, cor verde claro
"Fonte Principal" - Título da seção
```

### Fonte Secundária: Sen Family

**Características:**
- **Família**: Sen
- **Uso**: Textos secundários, descrições, corpo de texto
- **Aplicação**:
  - Frase "Proteção e Benefícios"
  - Textos descritivos
  - Conteúdo de cards

**Exemplo de Uso:**
```
"Proteção e Benefícios" - Frase secundária
Lorem ipsum - Corpo de texto
```

### Caracteres Suportados

Ambas as fontes suportam:
- **Alfabeto**: Aa-Zz (maiúsculas e minúsculas)
- **Números**: 0-9
- **Símbolos**: !@#$%^&*()

---

## 🧩 Componentes e Elementos

### Cards

**Estrutura:**
- Background: Verde claro
- Borda: Arredondada
- Flag/Ribbon: Verde claro com número em verde escuro (canto superior direito)
- Conteúdo: Texto em verde escuro
- Espaçamento: Generoso

**Variações:**
- Card 01: Fonte Principal
- Card 02: Fonte Secundária

### Botões

#### Botão Primário (Salvar / Link permanente)
- **Background**: Verde escuro
- **Texto**: Branco
- **Ícone**: Branco (floppy disk, chain link)
- **Estilo**: Retangular, arredondado
- **Hierarquia**: Primária

#### Botão Secundário (Seguir tudo)
- **Background**: Verde escuro
- **Texto**: Branco
- **Ícone**: Branco (plus)
- **Estilo**: Retangular, arredondado

#### Botão de Interação (Curtir)
- **Background**: Azul
- **Ícone**: Branco (thumbs-up)
- **Estilo**: Circular ou retangular
- **Contador**: Número visível (ex: "16")

### Flags/Ribbons

- **Background**: Verde claro
- **Texto**: Verde escuro (número)
- **Posição**: Canto superior direito dos cards
- **Formato**: Ribbon-like, arredondado

### Pop-ups/Overlays

- **Background**: Cinza escuro
- **Texto**: Branco
- **Elementos**:
  - Thumbnail (imagem pequena)
  - Título do projeto
  - Informações do proprietário
  - Botões de ação (Seguir, Curtir)
  - Botão fechar (X)

---

## 📐 Espaçamento e Layout

### Estrutura de Seções

1. **Seção de Fontes** (Topo)
   - Background: Verde escuro
   - Cards: Verde claro, lado a lado
   - Espaçamento: Centralizado

2. **Seção Interativa** (Meio)
   - Background: Verde claro
   - Botões: Alinhados à esquerda
   - Espaçamento: Generoso

3. **Seção de Conteúdo** (Base)
   - Background: Verde claro
   - Pop-ups: Centralizados
   - Elementos flutuantes: Cantos

### Princípios de Espaçamento

- **Generoso**: Espaçamento amplo entre elementos
- **Centralizado**: Cards e elementos principais centralizados
- **Hierárquico**: Diferentes níveis de espaçamento para hierarquia visual

---

## 🎯 Princípios de Design

### Minimalismo
- Paleta limitada (2 cores principais)
- Elementos essenciais apenas
- Espaço em branco generoso

### Contraste
- Verde escuro vs. Verde claro
- Texto escuro em fundo claro
- Texto claro em fundo escuro

### Consistência
- Mesma estrutura de cards
- Botões com estilo uniforme
- Tipografia hierárquica clara

### Modernidade
- Fontes modernas (Poppins, Sen)
- Elementos arredondados
- Layout limpo e organizado

---

## 💡 Aplicação para Gonjiu

### Cores Adaptadas

**Opção 1: Manter Verde (Tema Artes Marciais)**
- Verde escuro: `#1B5E20` ou similar
- Verde claro: `#A5D6A7` ou similar
- Mantém identidade esportiva/marcial

**Opção 2: Adaptar para Indigo (Tema Existente)**
- Indigo escuro: `#4F46E5` (já usado no projeto)
- Indigo claro: `#C7D2FE` ou similar
- Mantém consistência com design atual

### Tipografia

**Recomendação:**
- **Principal**: Poppins Semibold (moderna, legível)
- **Secundária**: Sen ou Inter (alternativa moderna)
- **Corpo**: Sen Regular ou Inter Regular

### Componentes

**Inspirações:**
- Cards com flags/ribbons para categorização
- Botões com ícones claros
- Espaçamento generoso
- Layout limpo e organizado

---

## 📋 Checklist de Implementação

### Cores
- [ ] Definir valores hex/rgb das cores principais
- [ ] Criar escala de tons (claro, médio, escuro)
- [ ] Definir cores de texto (contraste adequado)
- [ ] Cores de estado (hover, active, disabled)

### Tipografia
- [ ] Importar Poppins (Google Fonts ou similar)
- [ ] Importar Sen ou alternativa
- [ ] Definir escala tipográfica (sizes)
- [ ] Definir pesos (weights) para cada fonte
- [ ] Line heights e letter spacing

### Componentes
- [ ] Card component (com flag opcional)
- [ ] Button variants (primary, secondary, interaction)
- [ ] Flag/Ribbon component
- [ ] Pop-up/Modal component

### Espaçamento
- [ ] Sistema de espaçamento (4px, 8px, 16px, etc.)
- [ ] Padding padrão para cards
- [ ] Margens entre seções
- [ ] Gaps em grids/flex

---

## 🔗 Referências

- **Projeto Original**: [Behance - vaℓℓue](https://www.behance.net/gallery/184037717/vaue-Protecao-e-Beneficios?locale=pt_BR)
- **Fontes**:
  - [Poppins - Google Fonts](https://fonts.google.com/specimen/Poppins)
  - [Sen - Google Fonts](https://fonts.google.com/specimen/Sen)

---

**Nota**: Esta análise foi feita com base na visualização do projeto no Behance. Para valores exatos de cores (hex/rgb), recomenda-se usar ferramentas como Eye Dropper ou extrair do design original se disponível.

