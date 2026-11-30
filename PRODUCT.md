# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Primary user: an individual credit cardholder in Brazil who shares one or more credit cards with family members, partners, friends, or roommates and needs to track who owes what on each monthly statement.

## Product Purpose

VóBank eliminates spreadsheet chaos when sharing credit cards. The cardholder registers cards, co-spenders, and purchases (including multi-month installments and fixed-amount or percentage splits), while the app assigns charges to the right monthly statement based on each card's closing day, tracks paid vs. pending settlements per person, and sends local due-date reminders.

## Positioning

A single-cardholder shared-credit-card tracker built around Brazilian billing-cycle mechanics (closing day vs. due day, installment schedules, and per-person split settlement) rather than generic group expense splitting or a multi-user social ledger.

## Operating Context

- **Single-cardholder model:** The cardholder logs people, cards, purchases, splits, and monthly settlements for themselves; co-spenders do not sign in.
- **Locale & currency:** Portuguese (PT-BR) interface and BRL (`R$`) currency only.
- **Notifications:** Local reminders via `expo-notifications` 1 day before and on each due date.
- **Appearance:** Supports light and dark modes via system preference detection with a manual toggle.

## Capabilities and Constraints

- **People:** Register co-spenders with name and identifying color.
- **Credit Cards & Invoices:** Each card defines a closing day (_dia de fechamento_) and due day (_dia de vencimento_); purchase dates before or after closing determine the target invoice.
- **Purchase Splitting & Installments:** Split purchases between the cardholder and one or more people by fixed amounts or percentages, generating monthly installments with per-person paid/pending status.
- **Auth & Persistence:** JWT authentication stored with `expo-secure-store` on the client, backed by Expo Router API routes and PostgreSQL with Drizzle ORM.
- **Scope Constraints:** PT-BR and BRL (`R$`) only; no multi-user shared ledger or multi-currency support.

## Brand Commitments

- **Name & Identifiers:** VóBank (`com.vobank.app`, URL scheme `finances`).
- **Existing Assets:** App icons and light/dark splash screen assets under `assets/images/`.

## Evidence on Hand

- Existing Expo / React Native mobile client and API implementation in `src/app/`, `src/[feature]/`, `src/server/`, and `src/shared/`.
- Product & architecture documentation in `README.md` and `AGENTS.md`.
- Existing visual system documentation in `DESIGN.md`.

## Product Principles

- **Billing-cycle accuracy first:** Closing day vs. due day and installment math must always reflect real monthly card statements.
- **Single-cardholder speed:** Recording a purchase, split, or settlement stays fast without requiring co-spenders to create accounts.
- **Clarity per person and per month:** The cardholder can immediately see who owes what on each invoice and which shares are settled.
- **Native-feeling adaptability:** Respect iOS and Android platform conventions, light/dark themes, and tactile feedback.
