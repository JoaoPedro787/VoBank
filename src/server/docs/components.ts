import { OpenApiDocument } from "./types";
import { requestIdResponseHeader } from "./paths/shared";

const defaultErrorHeaders = {
  "x-request-id": requestIdResponseHeader,
};

export const openApiComponents: OpenApiDocument["components"] = {
  securitySchemes: {
    bearerAuth: {
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT",
      description:
        "Token JWT retornado em `/api/auth/login` ou `/api/auth/register`. Informe no cabeçalho `Authorization: Bearer <token>`.",
    },
  },
  schemas: {
    ApiErrorResponse: {
      type: "object",
      required: ["error"],
      properties: {
        error: {
          type: "string",
          example: "Recurso não encontrado",
        },
      },
    },
    ValidationIssue: {
      type: "object",
      required: ["path", "message"],
      properties: {
        path: { type: "string", example: "email" },
        message: { type: "string", example: "Formato de e-mail inválido" },
      },
    },
    ValidationErrorResponse: {
      type: "object",
      required: ["error", "details"],
      properties: {
        error: { type: "string", example: "Dados de requisição inválidos" },
        details: {
          type: "array",
          items: { $ref: "#/components/schemas/ValidationIssue" },
        },
      },
    },
    MessageResponse: {
      type: "object",
      required: ["message"],
      properties: {
        message: { type: "string", example: "Operação realizada com sucesso" },
      },
    },
    RegisterRequest: {
      type: "object",
      required: ["name", "email", "password"],
      properties: {
        name: { type: "string", minLength: 2, example: "Maria Silva" },
        email: { type: "string", format: "email", example: "maria@vobank.app" },
        password: { type: "string", minLength: 6, example: "segredo123" },
      },
    },
    LoginRequest: {
      type: "object",
      required: ["email", "password"],
      properties: {
        email: { type: "string", format: "email", example: "maria@vobank.app" },
        password: { type: "string", minLength: 1, example: "segredo123" },
      },
    },
    UserResponse: {
      type: "object",
      required: ["id", "name", "email", "createdAt", "updatedAt"],
      properties: {
        id: { type: "string", format: "uuid" },
        name: { type: "string", example: "Maria Silva" },
        email: { type: "string", format: "email", example: "maria@vobank.app" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
      },
    },
    AuthResponse: {
      type: "object",
      required: ["user", "token"],
      properties: {
        user: { $ref: "#/components/schemas/UserResponse" },
        token: {
          type: "string",
          example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        },
      },
    },
    CreatePersonRequest: {
      type: "object",
      required: ["name", "color"],
      properties: {
        name: { type: "string", minLength: 1, maxLength: 100, example: "João" },
        color: {
          type: "string",
          pattern: "^#[0-9A-Fa-f]{6}$",
          example: "#3B82F6",
        },
      },
    },
    UpdatePersonRequest: {
      type: "object",
      properties: {
        name: { type: "string", minLength: 1, maxLength: 100, example: "João Pedro" },
        color: {
          type: "string",
          pattern: "^#[0-9A-Fa-f]{6}$",
          example: "#10B981",
        },
      },
    },
    PersonResponse: {
      type: "object",
      required: ["id", "userId", "name", "color", "createdAt", "updatedAt"],
      properties: {
        id: { type: "string", format: "uuid" },
        userId: { type: "string", format: "uuid" },
        name: { type: "string", example: "João" },
        color: { type: "string", example: "#3B82F6" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
      },
    },
    CreateCreditCardRequest: {
      type: "object",
      required: ["name", "color", "closingDay", "dueDay"],
      properties: {
        name: { type: "string", minLength: 1, maxLength: 100, example: "Nubank" },
        flag: {
          type: "string",
          minLength: 1,
          maxLength: 50,
          default: "Outro",
          example: "Mastercard",
        },
        color: {
          type: "string",
          pattern: "^#[0-9A-Fa-f]{6}$",
          example: "#8A05BE",
        },
        closingDay: { type: "integer", minimum: 1, maximum: 31, example: 5 },
        dueDay: { type: "integer", minimum: 1, maximum: 31, example: 12 },
        limit: { type: "number", nullable: true, example: 5000.0 },
      },
    },
    UpdateCreditCardRequest: {
      type: "object",
      properties: {
        name: { type: "string", minLength: 1, maxLength: 100, example: "Nubank Ultravioleta" },
        flag: { type: "string", minLength: 1, maxLength: 50, example: "Mastercard" },
        color: {
          type: "string",
          pattern: "^#[0-9A-Fa-f]{6}$",
          example: "#8A05BE",
        },
        closingDay: { type: "integer", minimum: 1, maximum: 31, example: 5 },
        dueDay: { type: "integer", minimum: 1, maximum: 31, example: 12 },
        limit: { type: "number", nullable: true, example: 8000.0 },
      },
    },
    CreditCardResponse: {
      type: "object",
      required: [
        "id",
        "userId",
        "name",
        "flag",
        "color",
        "closingDay",
        "dueDay",
        "createdAt",
        "updatedAt",
      ],
      properties: {
        id: { type: "string", format: "uuid" },
        userId: { type: "string", format: "uuid" },
        name: { type: "string", example: "Nubank" },
        flag: { type: "string", example: "Mastercard" },
        color: { type: "string", example: "#8A05BE" },
        closingDay: { type: "integer", example: 5 },
        dueDay: { type: "integer", example: 12 },
        limit: { type: "string", nullable: true, example: "5000.00" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
      },
    },
    CreditCardSummary: {
      type: "object",
      required: ["id", "name", "flag", "color", "closingDay", "dueDay"],
      properties: {
        id: { type: "string", format: "uuid" },
        name: { type: "string", example: "Nubank" },
        flag: { type: "string", example: "Mastercard" },
        color: { type: "string", example: "#8A05BE" },
        closingDay: { type: "integer", example: 5 },
        dueDay: { type: "integer", example: 12 },
      },
    },
    PersonSummary: {
      type: "object",
      required: ["id", "name", "color"],
      properties: {
        id: { type: "string", format: "uuid" },
        name: { type: "string", example: "João" },
        color: { type: "string", example: "#3B82F6" },
      },
    },
    SplitInput: {
      type: "object",
      description:
        "Define o rateio para uma pessoa cadastrada ou para o titular (personId null/omitido).",
      properties: {
        personId: { type: "string", format: "uuid", nullable: true },
        amount: { type: "number", minimum: 0.01, example: 150.0 },
        percentage: { type: "number", minimum: 0, maximum: 100, example: 50 },
      },
    },
    CreatePurchaseRequest: {
      type: "object",
      required: ["description", "totalAmount", "paymentMethod"],
      properties: {
        description: { type: "string", minLength: 1, maxLength: 255, example: "Supermercado" },
        totalAmount: { type: "number", minimum: 0.01, example: 300.0 },
        purchaseDate: { type: "string", format: "date-time", example: "2026-11-28T14:30:00.000Z" },
        paymentMethod: { type: "string", enum: ["cash", "debit", "credit"], example: "credit" },
        creditCardId: {
          type: "string",
          format: "uuid",
          nullable: true,
          description: "Obrigatório quando paymentMethod for `credit`.",
        },
        totalInstallments: { type: "integer", minimum: 1, default: 1, example: 3 },
        splits: {
          type: "array",
          items: { $ref: "#/components/schemas/SplitInput" },
        },
      },
    },
    UpdatePurchaseRequest: {
      type: "object",
      description:
        "Permite editar descrição, data da compra e rateios de parcelas em aberto. Campos estruturais (paymentMethod, creditCardId, totalAmount, totalInstallments) são imutáveis.",
      properties: {
        description: {
          type: "string",
          minLength: 1,
          maxLength: 255,
          example: "Supermercado Atacado",
        },
        purchaseDate: { type: "string", format: "date-time", example: "2026-11-28T14:30:00.000Z" },
        paymentMethod: { type: "string", enum: ["cash", "debit", "credit"] },
        creditCardId: { type: "string", format: "uuid", nullable: true },
        totalAmount: { type: "number", minimum: 0.01 },
        totalInstallments: { type: "integer", minimum: 1 },
        splits: {
          type: "array",
          items: { $ref: "#/components/schemas/SplitInput" },
        },
      },
    },
    ToggleInstallmentSplitPaidRequest: {
      type: "object",
      required: ["isPaid"],
      properties: {
        isPaid: { type: "boolean", example: true },
      },
    },
    InstallmentSplitResponse: {
      type: "object",
      required: ["id", "installmentId", "amount", "isPaid", "createdAt", "updatedAt"],
      properties: {
        id: { type: "string", format: "uuid" },
        installmentId: { type: "string", format: "uuid" },
        personId: { type: "string", format: "uuid", nullable: true },
        amount: { type: "string", example: "50.00" },
        percentage: { type: "string", nullable: true, example: "50.00" },
        isPaid: { type: "boolean", example: false },
        paidAt: { type: "string", format: "date-time", nullable: true },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
        person: { $ref: "#/components/schemas/PersonSummary" },
      },
    },
    InstallmentResponse: {
      type: "object",
      required: [
        "id",
        "purchaseId",
        "installmentNumber",
        "amount",
        "dueDate",
        "billingMonth",
        "billingYear",
        "createdAt",
        "updatedAt",
      ],
      properties: {
        id: { type: "string", format: "uuid" },
        purchaseId: { type: "string", format: "uuid" },
        installmentNumber: { type: "integer", example: 1 },
        amount: { type: "string", example: "100.00" },
        dueDate: { type: "string", format: "date-time" },
        billingMonth: { type: "integer", example: 12 },
        billingYear: { type: "integer", example: 2026 },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
        splits: {
          type: "array",
          items: { $ref: "#/components/schemas/InstallmentSplitResponse" },
        },
      },
    },
    PurchaseResponse: {
      type: "object",
      required: [
        "id",
        "userId",
        "description",
        "totalAmount",
        "purchaseDate",
        "paymentMethod",
        "totalInstallments",
        "createdAt",
        "updatedAt",
      ],
      properties: {
        id: { type: "string", format: "uuid" },
        userId: { type: "string", format: "uuid" },
        creditCardId: { type: "string", format: "uuid", nullable: true },
        description: { type: "string", example: "Supermercado" },
        totalAmount: { type: "string", example: "300.00" },
        purchaseDate: { type: "string", format: "date-time" },
        paymentMethod: { type: "string", enum: ["cash", "debit", "credit"], example: "credit" },
        totalInstallments: { type: "integer", example: 3 },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
        creditCard: { $ref: "#/components/schemas/CreditCardSummary" },
        installments: {
          type: "array",
          items: { $ref: "#/components/schemas/InstallmentResponse" },
        },
      },
    },
    DashboardSplitItem: {
      type: "object",
      required: [
        "id",
        "installmentId",
        "purchaseId",
        "purchaseDescription",
        "paymentMethod",
        "creditCardName",
        "installmentNumber",
        "totalInstallments",
        "amount",
        "dueDate",
        "billingMonth",
        "billingYear",
        "isPaid",
        "paidAt",
        "isOverdue",
      ],
      properties: {
        id: { type: "string", format: "uuid" },
        installmentId: { type: "string", format: "uuid" },
        purchaseId: { type: "string", format: "uuid" },
        purchaseDescription: { type: "string", example: "Supermercado" },
        paymentMethod: { type: "string", enum: ["cash", "debit", "credit"] },
        creditCardName: { type: "string", nullable: true, example: "Nubank" },
        installmentNumber: { type: "integer", example: 1 },
        totalInstallments: { type: "integer", example: 3 },
        amount: { type: "number", example: 50.0 },
        dueDate: { type: "string", format: "date-time" },
        billingMonth: { type: "integer", example: 11 },
        billingYear: { type: "integer", example: 2026 },
        isPaid: { type: "boolean", example: false },
        paidAt: { type: "string", format: "date-time", nullable: true },
        isOverdue: { type: "boolean", example: false },
      },
    },
    PersonDashboardSummary: {
      type: "object",
      required: [
        "personId",
        "name",
        "color",
        "isUser",
        "totalCommitted",
        "totalPaid",
        "totalPending",
        "totalOverdue",
        "paidCount",
        "pendingCount",
        "overdueCount",
        "totalSplitsCount",
        "splits",
      ],
      properties: {
        personId: { type: "string", format: "uuid", nullable: true },
        name: { type: "string", example: "Você (Titular)" },
        color: { type: "string", example: "#3B82F6" },
        isUser: { type: "boolean", example: true },
        totalCommitted: { type: "number", example: 450.0 },
        totalPaid: { type: "number", example: 150.0 },
        totalPending: { type: "number", example: 300.0 },
        totalOverdue: { type: "number", example: 0 },
        paidCount: { type: "integer", example: 1 },
        pendingCount: { type: "integer", example: 2 },
        overdueCount: { type: "integer", example: 0 },
        totalSplitsCount: { type: "integer", example: 3 },
        splits: {
          type: "array",
          items: { $ref: "#/components/schemas/DashboardSplitItem" },
        },
      },
    },
    DashboardResponse: {
      type: "object",
      required: [
        "month",
        "year",
        "totalCommitted",
        "totalPaid",
        "totalPending",
        "totalOverdue",
        "installmentsCount",
        "byPerson",
      ],
      properties: {
        month: { type: "integer", example: 11 },
        year: { type: "integer", example: 2026 },
        totalCommitted: { type: "number", example: 900.0 },
        totalPaid: { type: "number", example: 300.0 },
        totalPending: { type: "number", example: 600.0 },
        totalOverdue: { type: "number", example: 0 },
        installmentsCount: { type: "integer", example: 4 },
        byPerson: {
          type: "array",
          items: { $ref: "#/components/schemas/PersonDashboardSummary" },
        },
      },
    },
  },
  responses: {
    BadRequest: {
      description: "Dados de requisição inválidos ou regra de negócio violada",
      headers: defaultErrorHeaders,
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/ValidationErrorResponse" },
        },
      },
    },
    Unauthorized: {
      description: "Token JWT ausente, inválido ou credenciais incorretas",
      headers: defaultErrorHeaders,
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/ApiErrorResponse" },
        },
      },
    },
    NotFound: {
      description: "Recurso não encontrado",
      headers: defaultErrorHeaders,
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/ApiErrorResponse" },
        },
      },
    },
    NotModified: {
      description: "Conteúdo não modificado (ETag corresponde ao header If-None-Match)",
      headers: {
        "x-request-id": requestIdResponseHeader,
        ETag: {
          description: "Weak ETag da versão atual do recurso",
          schema: { type: "string", example: 'W/"128-9f86d081884c7d659a2feaa0c55ad015"' },
        },
        "Cache-Control": {
          description: "Política de revalidação privada por usuário",
          schema: { type: "string", example: "private, no-cache" },
        },
        Vary: {
          description: "Variação por credencial de autorização",
          schema: { type: "string", example: "Authorization" },
        },
      },
    },
    Conflict: {
      description: "Conflito com recurso já existente",
      headers: defaultErrorHeaders,
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/ApiErrorResponse" },
        },
      },
    },
    InternalServerError: {
      description: "Erro interno do servidor",
      headers: defaultErrorHeaders,
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/ApiErrorResponse" },
        },
      },
    },
  },
};
