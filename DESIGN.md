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

<!-- impeccable:design-map -->

Name: VóBank
Colors: primary #059669, primary-hover #047857, primary-foreground #FFFFFF, background-light #F6F7F6, card-light #FFFFFF, foreground-light #111614, muted-light #ECEFED, muted-foreground-light #525E58, accent-light #E6F4EE (+16 more in the frontmatter)
Fonts: CabinetGrotesk-Bold (heading); Switzer-Regular (body); Switzer-Semibold (label)
Spacing: xs 4px, sm 8px, md 16px, lg 20px, xl 24px
Radius: sm 8px, md 10px, lg 12px, card 14px, pill 9999px
Elevation:

- Hierarquia por degrau tonal e hairline: Em vez de sombras pesadas ou fundos coloridos em cascata, a separação entre --background e --card ocorre por contraste tonal limpo acompanhado de borda 1px (hairlineWidth) em --border.
- Modais e Bottom Sheets: Usam --popover (#FFFFFF no claro, #1E2622 no escuro) com scrim semitransparente atrás do sheet.
  Full: .impeccable/design-full.md (read a section when you need its detail)
