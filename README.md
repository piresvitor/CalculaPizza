[HTML_BADGE]: https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white
[CSS_BADGE]: https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white
[JS_BADGE]: https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black
[LOCALSTORAGE_BADGE]: https://img.shields.io/badge/Storage-LocalStorage-4A5568?style=for-the-badge&logo=html5&logoColor=white
[EXCEL_BADGE]: https://img.shields.io/badge/Export-CSV_/_Excel-217346?style=for-the-badge&logo=microsoft-excel&logoColor=white
[DEMO_BADGE]: https://img.shields.io/badge/🚀_Acessar_Aplicação_Online-10B981?style=for-the-badge

<h1 align="center" style="font-weight: bold;">🍕 Calcula Pizza 2026: Engenharia de Cardápio, CMV & Precificação 📊</h1>

<p align="center">
  <a href="https://piresvitor.github.io/CalculaPizza/" target="_blank">
    <img src="https://img.shields.io/badge/🚀_Acessar_Aplicação_Online-10B981?style=for-the-badge" alt="Acessar Calcula Pizza Online" />
  </a>
</p>

### 🛠️ Tecnologias Utilizadas
![html][HTML_BADGE] ![css][CSS_BADGE] ![javascript][JS_BADGE] ![localstorage][LOCALSTORAGE_BADGE] ![excel][EXCEL_BADGE]

<details open="open">
<summary>📑 Sumário</summary>

- [🌐 Demonstração Online](#-demonstração-online)
- [📋 Sobre o Projeto](#-sobre-o-projeto)
  - [🎯 Objetivos](#-objetivos)
  - [✨ Funcionalidades Principais](#-funcionalidades-principais)
- [🏗️ Arquitetura e Estrutura de Arquivos](#-arquitetura-e-estrutura-de-arquivos)
- [📍 Estratégias Comerciais & Regras de Negócio](#-estratégias-comerciais--regras-de-negócio)
- [🚀 Futuras Melhorias (Roadmap)](#-futuras-melhorias-roadmap)
- [👨‍💻 Autor](#-autor)

</details>

## 🌐 Demonstração Online

Acesse e utilize a aplicação gratuitamente no navegador através do GitHub Pages:  
👉 **[https://piresvitor.github.io/CalculaPizza/](https://piresvitor.github.io/CalculaPizza/)**

## 📋 Sobre o Projeto

Gerenciar e precificar itens de cardápio em marketplaces de delivery é um desafio complexo devido à alta variabilidade de taxas (comissões de planos, taxas de pagamento online, custos de adiantamento de recebíveis, impostos e logística de entrega) somada ao controle exato de insumos na cozinha.

O **Calcula Pizza** foi desenvolvido para solucionar esse problema de ponta a ponta: além de uma **Ficha Técnica & Calculadora de CMV** integrada (onde o lojista cadastra ingredientes por **KG** ou **Unidade**), o sistema permite calcular com precisão cirúrgica o **preço de venda ideal** com base na margem de lucro desejada, ou **simular o lucro real** de preços já praticados no cardápio nas plataformas **iFood** e **99Food**.

### 🎯 Objetivos
1. **Controle de Ficha Técnica & CMV:** Calcular o custo real de produção por produto a partir da gramatura ou unidade de cada insumo, isolando embalagem e custo operacional.
2. **Eliminar Prejuízos Ocultos:** Mapear rigorosamente todas as deduções de taxas das plataformas, impostos federais e custos logísticos fixos por pedido.
3. **Previsibilidade Financeira & Agilidade:** Dar autonomia ao lojista para alternar entre metas de margem percentual líquida ou lucro fixo em moeda (R$), com persistência local e importação/exportação em CSV.

### ✨ Funcionalidades Principais
- **Navegação Integrada (`Calculadora iFood & 99` e `Cadastro & CMV`):** Menu superior para alternar entre a montagem da ficha técnica e a simulação de preço de venda, enviando os custos calculados direto para a precificação com um clique.
- **Ficha Técnica & Calculadora de CMV:**
  - Cadastro, edição e exclusão de múltiplos produtos e suas listas de ingredientes.
  - Suporte a medidas por **KG (Quilo)** ou **Unidade (Un)** com edição rápida de cada ingrediente na lista ou na tabela.
  - Painel consolidado com destaque isolado para **Operacional**, **Embalagem / Caixa**, **CMV Total** e **Total Geral**.
  - **Importação e Exportação `.CSV`:** Importe fichas técnicas existentes ou exporte todo o catálogo de produtos e insumos em formato compatível com Excel.
- **Alternância & Comparativo de Plataformas:** Alterne instantaneamente entre **iFood** e **99Food** ou utilize a aba de comparação lado a lado para avaliar onde seu produto é mais rentável.
- **Gestão de Logística Dinâmica:** Escolha entre **Entrega Própria** (calculando o custo real do motoboy vs. taxa cobrada do cliente com subsídio dinâmico) ou **Entrega da Plataforma**.
- **Estratégias Comerciais Avançadas:**
  - Ativação de **Entrega Grátis** com cálculo de subsídio da loja.
  - Inclusão e ajuste de taxas de **Adiantamento de Recebíveis**.
  - **Promoções Inteligentes, Cupons e Campanhas:** Suporte a descontos percentuais, cupons 100% bancados pela loja e campanhas de coparticipação (onde parte do desconto é dada pelo iFood/99Food e parte é subsidiada pela pizzaria), gerando automaticamente a ancoragem visual *"De / Por"*.
- **Persistência com LocalStorage:** Produtos cadastrados, fichas técnicas e taxas personalizadas são salvos automaticamente no navegador.
- **Ferramentas de Otimização:** Botão de arredondamento psicológico inteligente para finais em `,90` e exportação estruturada de relatórios em formato **CSV** (padrão brasileiro `;`).

## 🏗️ Arquitetura e Estrutura de Arquivos

O **Calcula Pizza** é uma aplicação web cliente (*Client-Side Application*) modularizada, desenvolvida com foco em performance, portabilidade e ausência de dependências de servidores backend complexos:

```text
CalculaPizza/
├── index.html      # Estrutura semântica, menu de navegação, precificação e painel CMV
├── style.css       # Estilos globais, tema dark e animações de feedback
├── cmv.css         # Estilos da tabela de ingredientes e cards de destaque de custos
├── script.js       # Motor de cálculo financeiro (iFood/99Food), navegação e persistência
└── cmv.js          # Gestão de produtos/ingredientes, cálculos de CMV e import/export CSV 
```

- **Interface Gráfica e Estilização:** Construída utilizando **Tailwind CSS** via CDN aliado a CSS modular (`style.css` e `cmv.css`), garantindo um design system limpo, responsivo e adaptado com paleta em modo escuro (*Dark Mode*).
- **Motor de Cálculo e Reatividade:** Desenvolvido em **JavaScript puro (ES6+)** manipulando o DOM em tempo real. Cada alteração dispara instantaneamente o recálculo financeiro das margens e custos.
- **Camada de Persistência Local:** Utiliza a API nativa **LocalStorage** para armazenar tanto as configurações de taxas quanto o catálogo completo de produtos e ingredientes.
- **Interoperabilidade CSV:** Leitura (`FileReader`) e geração de arquivos CSV codificados em UTF-8 com BOM (`\uFEFF`) e separadores por ponto e vírgula (`;`), garantindo abertura limpa no Microsoft Excel ou Google Sheets.

## 📍 Estratégias Comerciais & Regras de Negócio

O sistema aplica rigorosas fórmulas matemáticas para descontar as taxas em cascata sobre o valor transacionado:
- **Composição do Custo de Produto:** Soma automática dos ingredientes (`QTD × Preço KG/Un`) + **Embalagem / Caixa** + **Custo Operacional**.
- **Deduções Percentuais:** Soma de comissão do plano da plataforma + taxa de pagamento online + taxa de adiantamento de recebíveis + imposto sobre o faturamento (Simples Nacional / DAS).
- **Coparticipação de Cupons:** No modelo compartilhado de campanhas (ex: iFood), o sistema subtrai do repasse líquido apenas o subsídio real que sai do caixa da pizzaria, calculando corretamente o impacto na margem final.

## 🚀 Futuras Melhorias (Roadmap)

Acompanhe o progresso e as próximas evoluções planejadas para o projeto:
- [x] **Catálogo de Produtos & Ficha Técnica (CMV):** Cadastro de múltiplos produtos com lista de ingredientes (KG ou Unidade), edição individual, visualização consolidada e importação/exportação em CSV.
- [ ] **Gráficos de Composição de Custos:** Integrar biblioteca de gráficos (como Chart.js) para exibir a distribuição percentual de custos de cada pizza (Insumos, Taxas, Impostos e Lucro).
- [ ] **Calculadora de Desconto Máximo:** Ferramenta reversa que indica ao lojista o limite de desconto aplicável em campanhas sem entrar na faixa de prejuízo por pedido.
- [ ] **Painel Consolidado de Rentabilidade do Cardápio:** Tabela comparativa exibindo preço sugerido, lucro líquido e margem de todos os produtos cadastrados simultaneamente.
- [ ] **Modo Claro (Light Mode):** Adicionar um botão de alternância de tema para atender usuários que preferem interfaces claras durante o dia.

## 👨‍💻 Autor

Desenvolvido por **Vitor Pires**.  
Acesse o sistema online: [piresvitor.github.io/CalculaPizza](https://piresvitor.github.io/CalculaPizza/)  
Conheça meu portfólio e outros projetos em: [piresvitor.github.io](https://piresvitor.github.io)