---
version: 1
slug: "src-app-tabs-index-tsx"
primary_target: "src/app/(tabs)/index.tsx"
related_targets: ["src/styles/global.css", "src/shared/constants/colors.ts"]
---

# Surface Brief: VóBank Mobile App (Cartão Black & Esmeralda)

- **Mode:** Operate
- **Scope:** App-wide visual system & theme tokens (`src/app/(tabs)/index.tsx`, `src/styles/global.css`, `src/shared/constants/colors.ts`)
- **Audience & Job:** Brazilian single cardholder managing shared credit cards, monthly invoices, splits, and settlements in PT-BR / BRL (`R$`).
- **Constraints:** Preserve `adaptive` iOS/Android native conventions, light & dark modes, and VóBank's emerald-green brand identity (`#059669` / `#10B981` / `#022C22` in `app.json`) without tinting backgrounds green.

## Direction contract

THESIS: Neutral matte-stone (light) and brushed-graphite (dark) surfaces let tabular financial figures and person-color badges breathe, reserving VóBank emerald strictly for primary actions, active navigation, and settled states.
OWN-WORLD: Cartão Black & Esmeralda — Light ground `#F6F7F6`, elevated white cards `#FFFFFF` with `#E2E6E4` 1px hairlines, ink `#111614`; Dark ground `#0E1210`, slate cards `#161C19` with `#26302B` hairlines, ink `#F2F4F3`; Emerald accent `#059669` (light) / `#10B981` (dark).
STORY: The cardholder opens VóBank, immediately reads the consolidated open invoice total and next closing/due date, scans who has paid vs. pending by person color badge, and logs a new shared purchase or marks a settlement in one tap.
FIRST VIEWPORT: Native bottom tab bar (Início, Cartões, Pessoas, Compras), top header with VóBank emerald mark and active month pill, consolidated invoice card with tabular `R$` total and closing/due metadata, primary emerald CTA, and grouped per-person settlement rows.
FORM: Cartão Black & Esmeralda (grounded candidate 5, seed:96f4dd4e98e6c4fb).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
