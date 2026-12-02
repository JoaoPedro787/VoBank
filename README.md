<div align="center">

# 💳 VóBank

**A modern mobile app for tracking shared credit cards, splitting purchases, and knowing exactly who owes what each month.**

[![React Native](https://img.shields.io/badge/React_Native-0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![Expo Router](https://img.shields.io/badge/Expo_Router-v58-4630EB?style=for-the-badge&logo=expo&logoColor=white)](https://docs.expo.dev/router/introduction/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![NativeWind](https://img.shields.io/badge/NativeWind_v4-Tailwind-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://www.nativewind.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.39-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![Zod](https://img.shields.io/badge/Zod-3.24-3E67B1?style=for-the-badge&logo=zod&logoColor=white)](https://zod.dev/)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Jest](https://img.shields.io/badge/Jest-Testing-C21325?style=for-the-badge&logo=jest&logoColor=white)](https://jestjs.io/)
[![pnpm](https://img.shields.io/badge/pnpm-Fast_PM-F69220?style=for-the-badge&logo=pnpm&logoColor=white)](https://pnpm.io/)

https://github.com/user-attachments/assets/30959062-dc48-4fce-9ccc-7f2b93c05b39

[Why VóBank?](#why-vóbank) • [Features](#features) • [Tech Stack](#tech-stack) • [Architecture](#architecture) • [Getting Started](#getting-started) • [Scripts](#available-scripts)

</div>

---

## Why VóBank?

Sharing a credit card with partners, family members, or friends is a common way to maximize rewards and share expenses, but managing the bill at the end of the month usually turns into spreadsheet chaos:

- **Split purchases:** Calculating fixed amounts or percentage splits manually gets messy fast.
- **Long-term installments:** Tracking 10x or 12x shared installments across upcoming statements is prone to forgotten debts.
- **Closing vs. due dates:** Purchases right before or after the closing date (_dia de fechamento_) fall onto different billing cycles.
- **Settlement ambiguity:** Knowing who has already paid their portion of the month's invoice and who is still pending.

**VóBank** treats shared credit cards as first-class citizens — automatically calculating billing cycles, splits, and installment schedules so everyone knows who owes what.

---

## Features

<table>
  <tr>
    <td width="50%"><strong>👥 People Management</strong><br/>Register friends, partners, or roommates with custom names and color badges for instant visual identification.</td>
    <td width="50%"><strong>💳 Credit Cards &amp; Invoices</strong><br/>Configure closing and due dates per card. Purchases are automatically assigned to the right billing cycle.</td>
  </tr>
  <tr>
    <td><strong>➗ Purchase Splitting</strong><br/>Split purchases between the cardholder and multiple people by exact fixed amounts or percentages.</td>
    <td><strong>📅 Installment Engine</strong><br/>Auto-generates monthly installment schedules and tracks paid vs. pending status per person for each invoice.</td>
  </tr>
  <tr>
    <td><strong>🔔 Due Date Reminders</strong><br/>Local notifications via <code>expo-notifications</code> alert you 1 day before and on the payment due date.</td>
    <td><strong>🌓 Adaptive Light &amp; Dark Mode</strong><br/>Full theme support with system color scheme detection, manual toggle, micro-animations, and haptic feedback.</td>
  </tr>
</table>

---

## Tech Stack

- **Mobile Client:** [React Native](https://reactnative.dev/) (`0.88`), [Expo](https://expo.dev/) (`SDK 58`), [Expo Router](https://docs.expo.dev/router/introduction/) (`v58`), TypeScript (`6.0`), [NativeWind v4](https://www.nativewind.dev/), `react-native-reanimated`, `react-native-gesture-handler`, [Phosphor Icons](https://phosphoricons.com/)
- **Backend & API:** Expo Router API Routes (`src/app/api/...`), PostgreSQL 18, [Drizzle ORM](https://orm.drizzle.team/) (`0.39`) & Drizzle Kit, [Zod](https://zod.dev/) (`3.24`), JWT + `bcryptjs`
- **Tooling & Quality:** `pnpm`, Docker & Docker Compose (`compose.yml`), ESLint 9, Prettier, TypeScript strict mode, Jest (`jest-expo`)

---

## Architecture

The project follows a **Feature-Based Architecture** across both mobile client code and server-side route logic.

<details>
<summary>Project Structure &amp; Testing Philosophy</summary>

```text
finances/
├── compose.yml              # Docker Compose setup for PostgreSQL and containerized services
├── drizzle.config.ts        # Drizzle ORM configuration
├── src/
│   ├── app/                 # Expo Router file-based routes
│   │   ├── (auth)/          # Authentication routes (login, register)
│   │   ├── (tabs)/          # Main tab navigation (dashboard, cards, people, purchases)
│   │   ├── (modals)/        # Modal sheets for creating/editing resources
│   │   └── api/             # Integrated API route handlers (+api.ts)
│   │
│   ├── [feature]/           # Client-side mobile feature modules:
│   │   │                    # (auth, credit-cards, dashboard, notifications, people, purchases)
│   │   ├── components/      # Feature-specific UI components
│   │   ├── hooks/           # Feature-specific React hooks
│   │   ├── services/        # Client API services
│   │   ├── types/           # Domain type definitions
│   │   └── tests/           # Feature unit and component tests
│   │
│   ├── server/              # Isolated backend domain logic
│   │   ├── [feature]/       # Feature backend services, schemas, and repositories
│   │   │   ├── *.service.ts # Business logic services
│   │   │   ├── *.schema.ts  # Zod request/response validation schemas
│   │   │   └── tests/       # Isolated in-memory unit tests (run in CI without DB)
│   │   └── shared/          # Database client, auth middleware, and HTTP response helpers
│   │
│   └── shared/              # Reusable UI components, design tokens, hooks, and helpers
│       ├── components/      # Shared buttons, cards, forms, dialogs, inputs
│       ├── hooks/           # useTheme, haptics, bottom sheet dismiss helpers
│       └── utils/           # Formatters (currency, dates, split calculations)
```

> **Testing Philosophy:** Business logic services and repositories are tested in-memory. Unit and automated tests do **not** depend on live database connections or `.env` secrets during CI runs (`pnpm check`).

</details>

---

## Getting Started

### Prerequisites

- **Node.js** (v20 or newer recommended)
- **pnpm** (`corepack enable` or `npm install -g pnpm`)
- **Docker & Docker Compose** (for running PostgreSQL)
- **Expo Go** on your physical device, or an **Android Emulator** / **iOS Simulator**

### Quick Start

```bash
git clone https://github.com/JoaoPedro787/finances-mb.git
cd finances-mb
pnpm install
cp .env.example .env
pnpm docker:db
pnpm db:push
pnpm start
```

> Or target a specific platform with `pnpm android`, `pnpm ios`, or `pnpm web`.

<details>
<summary>Environment Variables (.env)</summary>

```env
# Database (Local Postgres connection)
DATABASE_URL=postgresql://postgres:root@localhost:5432/finances

# Database (Docker Compose credentials)
POSTGRES_USER=postgres
POSTGRES_PASSWORD=root
POSTGRES_DB=finances
POSTGRES_PORT=5432

# Authentication
JWT_SECRET=supersecretjwtkeythatissufficientlylongandsecure12345

# App & API Logging
APP_ENV=development
LOG_LEVEL=debug
LOG_FORMAT=pretty

# Client API URL
# For testing with Expo Go on a physical phone, replace localhost with your machine's LAN IP:
# e.g., EXPO_PUBLIC_API_URL=http://192.168.1.100:8081
EXPO_PUBLIC_API_URL=http://localhost:8081
```

</details>

---

## Available Scripts

| Command            | Description                                                          |
| ------------------ | -------------------------------------------------------------------- |
| `pnpm start`       | Starts the Expo development server (with tunnel support)             |
| `pnpm check`       | Runs full project validation: Prettier, ESLint, TypeScript, and Jest |
| `pnpm test`        | Runs Jest test suite                                                 |
| `pnpm lint`        | Runs ESLint checks                                                   |
| `pnpm lint:fix`    | Runs ESLint and auto-fixes issues                                    |
| `pnpm format`      | Formats code with Prettier                                           |
| `pnpm typecheck`   | Validates TypeScript types without emitting files                    |
| `pnpm db:push`     | Pushes the Drizzle schema directly to the database                   |
| `pnpm db:studio`   | Opens Drizzle Studio in the browser to inspect database tables       |
| `pnpm docker:db`   | Starts the PostgreSQL Docker container                               |
| `pnpm docker:down` | Stops and removes Docker Compose containers                          |
| `pnpm docker:logs` | Streams logs from running Docker containers                          |

---

## License

This project is open-source and available under the [MIT License](LICENSE).
