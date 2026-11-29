# Project Guidelines & Rules

## 1. Padrão Arquitetural & Design de Código

### Feature-Based Architecture

O projeto segue estritamente uma arquitetura baseada em features tanto no client-side (mobile) quanto no server-side (API Routes):

- `src/app/`: Rotas do Expo Router (`(auth)`, `(tabs)`, `(modals)`, `api/`).
- `src/[feat]/`: Módulos de features do app (`components/`, `hooks/`, `services/`, `stores/`, `types/`, `utils/`, `tests/`).
- `src/shared/`: Recursos globais e reutilizáveis (`components/`, `constants/`, `hooks/`, `types/`, `utils/`, `lib/`, `tests/`).
- `src/server/`: Lógica de backend isolada (`server/shared/` para db/middleware e `server/[feat]/` para services, repositories, schemas Zod e `tests/`).

### Stack & Tecnologias

- **Gerenciador de Pacotes:** `pnpm` (obrigatório em todos os comandos de instalação e scripts).
- **Mobile:** React Native Expo com TypeScript.
- **Roteamento:** Expo Router (com API Routes integradas em `app/api/...`).
- **Documentação da API:** OpenAPI 3.0.3 + Swagger UI em `/api/docs` e `/api/docs/openapi` (exposta apenas quando `APP_ENV=development` no `.env`).
- **Banco de Dados & ORM:** Drizzle ORM conectado diretamente ao PostgreSQL local.
- **Segurança & Auth:** Autenticação com JWT, hashing seguro de senhas, armazenamento seguro com `expo-secure-store`.

### Qualidade de Código, TDD & Scripts

- **Linter & Formatação:** ESLint configurado para capturar erros ocultos e Prettier para formatação padrão.
- **Testes (TDD):** Implementação orientada a testes (TDD) para validar regras de negócio críticas. Os testes devem ficar organizados dentro da pasta `tests/` de cada feature (`src/[feat]/tests/`, `src/server/[feat]/tests/` e `src/shared/tests/`), evitando pastas globais soltas.
- **Testes Isolados e In-Memory (Sem .env/DB em CI):** Testes unitários/automatizados (executados em CI/GitHub Actions via `pnpm check`) **NUNCA** devem depender de variáveis de ambiente de banco de dados (`.env`, `DATABASE_URL`) nem de conexão ativa com banco de dados real. Não teste as rotas finais (`src/app/api/...`) diretamente caso elas importem a conexão com o banco de dados; em vez disso, teste os componentes isolados da rota em memória (services com repositórios in-memory/mocks, middlewares de autenticação, schemas Zod e utilitários de resposta HTTP).
- **Script Unificado de Validação:** Deve existir um script no `package.json` (ex: `pnpm check` ou `pnpm validate`) que executa em sequência:
  1. Verificação do Prettier (`prettier --check .`)
  2. Linter ESLint (`eslint .`)
  3. Suíte de testes (`jest` ou `vitest`)

### Documentação da API (Swagger / OpenAPI)

- **Localização e Exposição:** A especificação OpenAPI 3.0.3 e o renderer do Swagger UI ficam em `src/server/docs/` e são servidos pelas API Routes `src/app/api/docs+api.ts` (`GET /api/docs`) e `src/app/api/docs/openapi+api.ts` (`GET /api/docs/openapi`).
- **Controle de Ambiente:** A documentação só fica acessível quando `APP_ENV=development` no `.env` (em `production` ou quando ausente, as rotas retornam `404`).
- **Regra Obrigatória de Atualização:** Sempre que qualquer mudança ocorrer na API — como criação, remoção ou alteração de rotas em `src/app/api/`, parâmetros de query/path, schemas Zod em `src/server/[feat]/schemas/`, payloads de requisição, formatos de resposta, códigos HTTP ou requisitos de autenticação — a especificação em `src/server/docs/` **deve ser atualizada junto** na mesma alteração. A cobertura básica das rotas em `src/app/api/` é verificada automaticamente por `src/server/docs/tests/openapi.test.ts` no `pnpm check`.

### Design System & UI/UX

- **Componentes:** Estilo Shadcn UI adaptado para React Native (NativeWind v4 + React Native Reusables).
- **Tema:** Suporte completo a Modo Claro e Escuro, detectando as preferências do sistema (`useColorScheme()`) com opção de toggle.
- **Transições & Animações:** Micro-animações suaves (fade, scale-up, feedback tátil via haptics).
- **Boas Práticas de UI/UX & Roteamento de Skills:** Alinhadas com os padrões das skills de design, utilizando a skill `expo-overview` como ponto de entrada para identificar e selecionar a skill mais adequada conforme a solicitação do usuário.

### Regras de Negócio Fundamentais

1. **Pessoas:** Cada usuário pode cadastrar pessoas (com nome e cor identificadora) para vincular despesas.
2. **Rachar Compras:** Suporte para dividir o valor de compras entre o titular e uma ou mais pessoas cadastradas (porcentagem ou valores fixos), gerando parcelas individuais de acerto de contas.
3. **Cartões & Faturas:**
   - Todo cartão de crédito possui **dia de fechamento** e **dia de vencimento**.
   - O cálculo das parcelas deve considerar se a data da compra foi antes ou depois do fechamento para atribuir a fatura correta.
   - Status de parcela por pessoa: controle de quais parcelas foram pagas ou estão pendentes em cada mês.
4. **Notificações:** Alertas de vencimento de parcelas/faturas locais via `expo-notifications` (1 dia antes e no dia do vencimento).
