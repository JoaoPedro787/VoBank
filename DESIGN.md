---
name: VóBank
description: Cartão Black & Esmeralda — superfícies neutras em pedra fosca e grafite escovado com identidade esmeralda para gestão de cartões compartilhados.
colors:
  primary: "#059669"
  primary-hover: "#047857"
  primary-foreground: "#FFFFFF"
  background-light: "#F6F7F6"
  card-light: "#FFFFFF"
  foreground-light: "#111614"
  muted-light: "#ECEFED"
  muted-foreground-light: "#525E58"
  accent-light: "#E6F4EE"
  border-light: "#E2E6E4"
  input-light: "#D5DBD8"
  primary-dark: "#10B981"
  primary-hover-dark: "#34D399"
  primary-foreground-dark: "#071A13"
  background-dark: "#0E1210"
  card-dark: "#161C19"
  popover-dark: "#1E2622"
  foreground-dark: "#F2F4F3"
  muted-foreground-dark: "#9AA6A0"
  accent-dark: "#162921"
  border-dark: "#26302B"
  input-dark: "#2F3B35"
  success: "#059669"
  warning: "#D97706"
  destructive: "#DC2626"
typography:
  heading:
    fontFamily: "CabinetGrotesk-Bold, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Switzer-Regular, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  label:
    fontFamily: "Switzer-Semibold, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.04em"
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
  card: "14px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "20px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    padding: "14px 20px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  card:
    backgroundColor: "{colors.card-light}"
    textColor: "{colors.foreground-light}"
    rounded: "{rounded.card}"
    padding: "20px"
---

# VóBank Design System — Cartão Black & Esmeralda

## Overview

O sistema visual **Cartão Black & Esmeralda** substitui o antigo tema monocromático verde por superfícies neutras de alto contraste — pedra fosca no modo claro e grafite escovado no modo escuro — para que valores financeiros, datas de fechamento/vencimento e badges de pessoas tenham leitura imediata sem fadiga visual.

A identidade verde esmeralda do VóBank (`#059669` / `#10B981` / `#022C22` nos ícones e splash screens) permanece como âncora exclusiva de marca, ações primárias, aba ativa e status de pagamento quitado.

## Colors

### Estratégia de Cor (Restraint + Identity Anchor)

- **Fundos neutros:** `#F6F7F6` (pedra fosca, modo claro) e `#0E1210` (grafite profundo, modo escuro) eliminam a saturação contínua de fundo.
- **Superfícies elevadas:** `#FFFFFF` (claro) e `#161C19` / `#1E2622` (escuro) criam separação clara para cards de fatura, listas e modais.
- **Identidade Esmeralda:** `#059669` (claro) e `#10B981` (escuro) são reservados para CTAs primários, aba selecionada, indicador de foco (`--ring`) e selo de parcela paga.
- **Semântica financeira:**
  - **Pago / Sucesso:** `#059669` (claro) / `#10B981` (escuro)
  - **Pendente / Atenção:** `#D97706` (claro) / `#F59E0B` (escuro)
  - **Vencido / Destrutivo:** `#DC2626` (claro) / `#EF4444` (escuro)
- **Cores de Pessoas (`PRESET_COLORS`):** Mantêm saturação plena sobre os cards neutros para identificação instantânea de cada co-pagador.

### Tabela de Tokens

| Token CSS / Theme         | Modo Claro (`hex`) | Modo Escuro (`hex`) | Papel na Interface                           |
| ------------------------- | ------------------ | ------------------- | -------------------------------------------- |
| `--background`            | `#F6F7F6`          | `#0E1210`           | Fundo principal da tela                      |
| `--card`                  | `#FFFFFF`          | `#161C19`           | Cards de fatura, resumos e listas agrupadas  |
| `--popover` (`elevated`)  | `#FFFFFF`          | `#1E2622`           | Modais, bottom sheets e menus                |
| `--foreground`            | `#111614`          | `#F2F4F3`           | Títulos, valores em `R$` e texto principal   |
| `--muted-foreground`      | `#525E58`          | `#9AA6A0`           | Subtítulos, datas de fechamento/vencimento   |
| `--secondary` / `--muted` | `#ECEFED`          | `#1E2622`           | Superfícies de apoio, chips neutros          |
| `--accent`                | `#E6F4EE`          | `#162921`           | Fundo sutil para badges/pílulas selecionadas |
| `--primary`               | `#059669`          | `#10B981`           | Botões primários, aba ativa, selo de pago    |
| `--primary-foreground`    | `#FFFFFF`          | `#071A13`           | Texto/ícone sobre `--primary`                |
| `--border`                | `#E2E6E4`          | `#26302B`           | Linhas divisórias e bordas de 1px            |
| `--input`                 | `#D5DBD8`          | `#2F3B35`           | Contorno de campos de formulário             |

## Typography

- **Display & Headings:** `CabinetGrotesk-Bold` / `CabinetGrotesk-Extrabold` para títulos de tela e totais principais de fatura, com tracking contido (`-0.02em` a `-0.03em`).
- **UI & Body:** `Switzer-Regular`, `Switzer-Medium`, `Switzer-Semibold`, `Switzer-Bold` para rótulos, descrições de compra e controles.
- **Números Financeiros:** Sempre usar `tabular-nums` (`font-variant-numeric: tabular-nums`) em valores em `R$`, contadores de parcelas (`2/10`) e datas para alinhamento vertical perfeito.
- **Acessibilidade:** Respeitar Dynamic Type (iOS) e `fontScale` (Android), mantendo piso mínimo de `11pt`/`12sp` para metadados.

## Layout

- **Plataforma Adaptativa (`ios` e `android`):**
  - Respeitar `SafeAreaView` / window insets em todas as telas, especialmente sob notch/Dynamic Island e barras do sistema.
  - **Cabeçalho Leve (`ScreenHeader`):** Integrado diretamente sobre `--background` (sem bloco sólido com borda inferior), priorizando a primeira dobra.
  - **Navegação Principal:** Tab Bar nativa (`Início`, `Compras`, `Cartões`, `Pessoas`) com pílula ativa em `--accent` ao redor do ícone selecionado.
  - **Ação Primária de Polegar (`FloatingActionButton`):** Botão flutuante em `--primary` no canto inferior direito das abas principais (`+ Compra`, `+ Cartão`, `+ Pessoa`), com `paddingBottom: 96` nas listas para evitar sobreposição.
  - **Autenticação (`login` / `register`):** Layout aberto diretamente sobre `--background` (sem card externo), com campos sobre `--card`.
- **Ritmo e Densidade (Equilibrado):**
  - Padding horizontal padrão de `20px` (`lg`), espaçamento entre blocos de `16px` (`md`), e respiro maior acima de cabeçalhos de seção do que abaixo deles.
  - Alvos de toque mínimos de `44×44pt` (iOS) / `48×48dp` (Android).
  - Padronização monetária BRL (`formatBRL`: `R$ 1.234,56`) com `tabular-nums` em todos os valores.

## Elevation & Depth

- **Hierarquia por degrau tonal e hairline:** Em vez de sombras pesadas ou fundos coloridos em cascata, a separação entre `--background` e `--card` ocorre por contraste tonal limpo acompanhado de borda `1px` (`hairlineWidth`) em `--border`.
- **Modais e Bottom Sheets:** Usam `--popover` (`#FFFFFF` no claro, `#1E2622` no escuro) com scrim semitransparente atrás do sheet.

## Shapes

- **Cards e contêineres agrupados:** `12px` (`--radius: 0.75rem`) a `14px` (`rounded-14`).
- **Botões e inputs:** `12px` (`rounded-lg`).
- **Pílulas e badges:** `9999px` (`rounded-full`) para seletores de mês, chips de status e avatares circulares de pessoas.

## Components

- **Botão Primário & FAB (`FloatingActionButton`):** Fundo `--primary` (`#059669` claro / `#10B981` escuro), texto `--primary-foreground`, altura mínima confortável para toque (`>= 48px` em botões, `56px` no FAB em pílula).
- **Card de Resumo Mensal (`MonthlyMetricsCard`):** Contêiner único `--card` com borda `1px solid --border` (sem cards aninhados), total principal tabular em `--foreground` com badge de `% quitado`, barra de progresso segmentada (`--success` / `--destructive` / `--secondary`) e faixa inferior dividida por hairlines para `Pago`, `Pendente` e `Vencido`.
- **Cartão de Crédito (`CreditCardVisual`):** Face limpa com iluminação geométrica sutil, chip, ícone contactless, fechamento, vencimento e limite; ações (`Editar` / `Excluir`) posicionadas fora da face colorida do cartão.
- **Lista de Pessoas & Parcelas:** Linhas limpas sobre `--card` sem exibição de código HEX técnico; avatares circulares com inicial sobre `PRESET_COLORS`, valores tabulares à direita e status acionável.
- **Modais (`ModalSheet`):** Superfície `--popover`, valor `R$` em destaque no topo na criação de compras e divisores hairline internos em rateios multi-participante.
- **Inputs e Formulários:** Fundo `--card` ou `--background`, borda `--input`, anel de foco `--ring` (`#059669` / `#10B981`).

## Do's and Don'ts

- **Faça:** Use fundos neutros (`--background`) e cards limpos (`--card`) para que os números em `R$` e as cores das pessoas tenham destaque imediato.
- **Faça:** Reserve o verde esmeralda (`--primary`) para ações principais, estado ativo de navegação e confirmações de pagamento.
- **Faça:** Teste todas as telas tanto no modo claro quanto no modo escuro (`useColorScheme()` + toggle manual).
- **Não faça:** Não pinte fundos inteiros, cards ou bordas padrão com tons saturados de verde/menta — isso causa fadiga visual e destrói a hierarquia.
- **Não faça:** Não crie cards aninhados dentro de cards nem misture sombras difusas pesadas com bordas de 1px.
- **Não faça:** Não use `tabular-nums` apenas no total — aplique em toda coluna numérica de parcelas e faturas.
