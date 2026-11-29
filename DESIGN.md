# Sistema de Design Monocromático: Verde Esmeralda

Este documento define os tokens de cor, contrastes e diretrizes de aplicação para a paleta monocromática **Verde Esmeralda** (`HSL ~158°–160°`). O objetivo é substituir o uso tradicional de preto e branco puros por variações de luminância e saturação de um único matiz, garantindo coesão visual, conforto de leitura e hierarquia clara.

## 1. Visão Geral da Estratégia

- **Matiz Base:** Verde Esmeralda (`158°` a `160°` no círculo cromático).

- **Substituição do Preto Puro (`#000000`):** Utiliza-se `#022C22` (Verde Floresta Profundo), mantendo o contraste elevado sem rigidez visual.

- **Substituição do Branco Puro (`#FFFFFF`):** Utiliza-se `#ECFDF5` (Menta Suave) como base principal, reservando o branco puro apenas para elevações pontuais no modo claro, se necessário.

## 2. Tokens de Cor — Modo Claro (Light Mode)

Ideal para interfaces limpas, editoriais, produtos de saúde, finanças ou tecnologia sustentável.

| Token CSS          | Código HEX | Papel na Interface    | Diretriz de Uso                                                    |
| ------------------ | ---------- | --------------------- | ------------------------------------------------------------------ |
| `--bg-primary`     | `#ECFDF5`  | Fundo Principal       | Base geral da página e áreas amplas de respiro.                    |
| `--bg-secondary`   | `#D1FAE5`  | Superfície Secundária | Cards, seções alternadas e áreas de destaque sutil.                |
| `--bg-elevated`    | `#A7F3D0`  | Superfície Elevada    | Modais, estados de _hover_ em cartões e badges.                    |
| `--text-primary`   | `#022C22`  | Texto Principal       | Títulos, cabeçalhos e corpo de texto principal (contraste > 13:1). |
| `--text-secondary` | `#065F46`  | Texto Secundário      | Subtítulos, legendas, metadados e textos de apoio.                 |
| `--accent`         | `#059669`  | Destaque / Primária   | Botões principais (CTAs), links ativos e indicadores.              |
| `--accent-hover`   | `#047857`  | Destaque (Hover)      | Estado de interação ao passar o cursor sobre botões primários.     |
| `--accent-text`    | `#ECFDF5`  | Texto sobre Destaque  | Rótulos e ícones inseridos dentro de botões `--accent`.            |
| `--border`         | `#6EE7B7`  | Bordas e Divisores    | Contornos de inputs, linhas divisórias e separadores de cards.     |

## 3. Tokens de Cor — Modo Escuro (Dark Mode)

Ideal para dashboards modernos, landing pages de produtos digitais e interfaces noturnas envolventes.

| Token CSS          | Código HEX | Papel na Interface    | Diretriz de Uso                                                      |
| ------------------ | ---------- | --------------------- | -------------------------------------------------------------------- |
| `--bg-primary`     | `#022C22`  | Fundo Principal       | Base escura profunda da aplicação, reduzindo a fadiga ocular.        |
| `--bg-secondary`   | `#064E3B`  | Superfície Secundária | Cards, barras laterais e contêineres de conteúdo.                    |
| `--bg-elevated`    | `#065F46`  | Superfície Elevada    | Menus suspensos, tooltips e estado de _hover_ em cards.              |
| `--text-primary`   | `#ECFDF5`  | Texto Principal       | Títulos e textos principais em tom claro suave.                      |
| `--text-secondary` | `#6EE7B7`  | Texto Secundário      | Parágrafos de apoio, labels e descrições secundárias.                |
| `--accent`         | `#10B981`  | Destaque / Primária   | Botões principais e elementos de ação (mais luminoso para destaque). |
| `--accent-hover`   | `#34D399`  | Destaque (Hover)      | Estado de interação ao passar o cursor sobre botões primários.       |
| `--accent-text`    | `#022C22`  | Texto sobre Destaque  | Rótulos e ícones inseridos dentro de botões `--accent`.              |
| `--border`         | `#047857`  | Bordas e Divisores    | Delimitação sutil entre blocos e componentes.                        |

## 4. Boas Práticas de Aplicação

1. **Hierarquia por Luminância:** Evite adicionar sombras pesadas para separar elementos; prefira alternar entre `--bg-primary` e `--bg-secondary` acompanhados de uma borda sutil (`1px solid var(--border)`).

2. **Uso Moderado do `--accent`:** Reserve `#059669` (claro) e `#10B981` (escuro) estritamente para pontos de conversão, estados ativos e elementos que exigem atenção imediata do usuário.

3. **Cartões de Contraste Invertido:** Para destacar um elemento único (como um plano recomendado ou banner de aviso), utilize `--accent` como fundo e `--accent-text` como cor de fonte.
