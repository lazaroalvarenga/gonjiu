# Design System - Base Web (Uber)

## 🎨 Referência Principal

**Base Web** é o design system oficial da Uber e é a **única referência de design e UX** para o projeto Gonjiu.

### Regra Fundamental

> **Todo conteúdo da Uber sobre UX e design é lei neste projeto.**

Isso inclui:
- Componentes do Base Web
- Princípios de design da Uber
- Padrões de UX documentados pela Uber
- Guias de acessibilidade da Uber
- Melhores práticas de design da Uber

## 📚 Recursos Oficiais

### Base Web
- **Documentação**: https://baseweb.design/
- **GitHub**: https://github.com/uber/baseweb
- **Storybook**: https://baseweb.design/components/

### Design Principles (Uber)
- **Design Principles**: https://www.uber.com/newsroom/design-principles/
- **Design System Blog**: https://eng.uber.com/tag/design-systems/

## 🚀 Implementação

### Para React Native / Expo

O Base Web é primariamente para web (React), mas seus **princípios, padrões e componentes** devem ser adaptados para React Native usando:

- **Componentes nativos do React Native** seguindo os padrões visuais do Base Web
- **Tokens de design** (cores, tipografia, espaçamento) do Base Web
- **Padrões de interação** do Base Web

### Packages

O pacote `@gonjiu/ui` será construído seguindo os padrões do Base Web, adaptados para React Native.

## 🎯 Princípios do Base Web

1. **Consistência**: Componentes devem ser consistentes em toda a aplicação
2. **Acessibilidade**: Seguir padrões WCAG e práticas de acessibilidade da Uber
3. **Performance**: Componentes leves e otimizados
4. **Flexibilidade**: Componentes configuráveis e extensíveis
5. **Documentação**: Tudo deve ser bem documentado

## 📦 Componentes Base Web (Referência)

Ao implementar componentes em `@gonjiu/ui`, consulte sempre a documentação do Base Web:

- **Button** - https://baseweb.design/components/button/
- **Input** - https://baseweb.design/components/input/
- **Select** - https://baseweb.design/components/select/
- **Card** - https://baseweb.design/components/card/
- **Typography** - https://baseweb.design/components/typography/
- **Layout** - https://baseweb.design/components/layout-grid/
- **Navigation** - https://baseweb.design/components/navigation/
- E todos os outros componentes disponíveis

## 🎨 Tokens de Design

### Cores

Seguir a paleta de cores do Base Web:
- **Primary**: Cores primárias da marca
- **Semantic**: Success, Warning, Error, Info
- **Neutral**: Grays para backgrounds e borders

### Tipografia

Seguir a escala tipográfica do Base Web:
- Headings (H1-H6)
- Body text
- Captions
- Labels

### Espaçamento

Usar a escala de espaçamento do Base Web (4px, 8px, 12px, 16px, 24px, 32px, etc.)

## ✅ Checklist de Implementação

Ao criar um novo componente em `@gonjiu/ui`:

- [ ] Consultar a documentação do Base Web equivalente
- [ ] Seguir os padrões de acessibilidade da Uber
- [ ] Usar tokens de design consistentes
- [ ] Documentar props e uso
- [ ] Testar em diferentes tamanhos de tela
- [ ] Garantir performance adequada

## 🔗 Links Úteis

- [Base Web Documentation](https://baseweb.design/)
- [Base Web GitHub](https://github.com/uber/baseweb)
- [Uber Design Blog](https://eng.uber.com/tag/design-systems/)
- [Uber Design Principles](https://www.uber.com/newsroom/design-principles/)

## 📝 Notas Importantes

1. **Não reinventar a roda**: Se o Base Web tem um padrão, use-o
2. **Adaptação para React Native**: Adapte os padrões, não ignore-os
3. **Consistência acima de tudo**: Mantenha consistência mesmo ao adaptar
4. **Acessibilidade primeiro**: Sempre priorize acessibilidade como a Uber faz

---

**Lembre-se**: Base Web e conteúdo de UX da Uber são a referência absoluta. Quando em dúvida, consulte a documentação oficial.

