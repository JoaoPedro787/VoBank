import { OpenApiOperation, OpenApiPathItem } from "../types";
import {
  bearerSecurity,
  conditionalGetResponses,
  defaultErrorResponses,
  etagResponseHeaders,
  idPathParameter,
  ifNoneMatchHeaderParameter,
} from "./shared";

const purchaseIdParam = idPathParameter("UUID da compra");
const splitIdParam = idPathParameter("UUID da parcela de rateio (`installment_splits.id`)");

const togglePaidOperation: OpenApiOperation = {
  tags: ["Installments"],
  summary: "Marcar parcela de rateio como paga ou pendente",
  operationId: "toggleInstallmentSplitPaid",
  security: bearerSecurity,
  parameters: [splitIdParam],
  requestBody: {
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ToggleInstallmentSplitPaidRequest" },
      },
    },
  },
  responses: {
    "200": {
      description: "Status de pagamento atualizado",
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/InstallmentSplitResponse" },
        },
      },
    },
    "400": { $ref: "#/components/responses/BadRequest" },
    "404": { $ref: "#/components/responses/NotFound" },
    ...defaultErrorResponses,
  },
};

export const purchasesPaths: Record<string, OpenApiPathItem> = {
  "/api/purchases": {
    get: {
      tags: ["Purchases"],
      summary: "Listar compras com parcelas e rateios",
      operationId: "listPurchases",
      security: bearerSecurity,
      parameters: [
        ifNoneMatchHeaderParameter,
        {
          name: "month",
          in: "query",
          required: false,
          description: "Filtra parcelas pelo mês de faturamento (1 a 12)",
          schema: { type: "integer", minimum: 1, maximum: 12 },
        },
        {
          name: "year",
          in: "query",
          required: false,
          description: "Filtra parcelas pelo ano de faturamento (2000 a 2100)",
          schema: { type: "integer", minimum: 2000, maximum: 2100 },
        },
        {
          name: "creditCardId",
          in: "query",
          required: false,
          description: "Filtra compras vinculadas a um cartão de crédito",
          schema: { type: "string" },
        },
        {
          name: "personId",
          in: "query",
          required: false,
          description:
            "Filtra compras com rateio para uma pessoa específica (ou `user` para o titular)",
          schema: { type: "string" },
        },
        {
          name: "search",
          in: "query",
          required: false,
          description: "Busca textual na descrição da compra",
          schema: { type: "string" },
        },
      ],
      responses: {
        "200": {
          description: "Lista de compras encontradas",
          headers: etagResponseHeaders,
          content: {
            "application/json": {
              schema: {
                type: "array",
                items: { $ref: "#/components/schemas/PurchaseResponse" },
              },
            },
          },
        },
        ...conditionalGetResponses,
        "400": { $ref: "#/components/responses/BadRequest" },
        ...defaultErrorResponses,
      },
    },
    post: {
      tags: ["Purchases"],
      summary: "Criar compra com parcelamento e rateio",
      operationId: "createPurchase",
      security: bearerSecurity,
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/CreatePurchaseRequest" },
          },
        },
      },
      responses: {
        "201": {
          description: "Compra criada com parcelas e rateios gerados",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PurchaseResponse" },
            },
          },
        },
        "400": { $ref: "#/components/responses/BadRequest" },
        "404": { $ref: "#/components/responses/NotFound" },
        ...defaultErrorResponses,
      },
    },
  },
  "/api/purchases/{id}": {
    get: {
      tags: ["Purchases"],
      summary: "Buscar compra por ID",
      operationId: "getPurchase",
      security: bearerSecurity,
      parameters: [purchaseIdParam, ifNoneMatchHeaderParameter],
      responses: {
        "200": {
          description: "Detalhes da compra com parcelas e rateios",
          headers: etagResponseHeaders,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PurchaseResponse" },
            },
          },
        },
        ...conditionalGetResponses,
        "404": { $ref: "#/components/responses/NotFound" },
        ...defaultErrorResponses,
      },
    },
    put: {
      tags: ["Purchases"],
      summary: "Atualizar compra",
      description:
        "Atualiza descrição, data da compra ou rateios de parcelas em aberto. Alterar `paymentMethod`, `creditCardId`, `totalAmount` ou `totalInstallments` retorna erro 400.",
      operationId: "updatePurchase",
      security: bearerSecurity,
      parameters: [purchaseIdParam],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/UpdatePurchaseRequest" },
          },
        },
      },
      responses: {
        "200": {
          description: "Compra atualizada",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PurchaseResponse" },
            },
          },
        },
        "400": { $ref: "#/components/responses/BadRequest" },
        "404": { $ref: "#/components/responses/NotFound" },
        ...defaultErrorResponses,
      },
    },
    delete: {
      tags: ["Purchases"],
      summary: "Excluir compra",
      operationId: "deletePurchase",
      security: bearerSecurity,
      parameters: [purchaseIdParam],
      responses: {
        "200": {
          description: "Compra excluída com sucesso",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/MessageResponse" },
            },
          },
        },
        "404": { $ref: "#/components/responses/NotFound" },
        ...defaultErrorResponses,
      },
    },
  },
  "/api/installments/{id}/toggle-paid": {
    patch: togglePaidOperation,
    post: {
      ...togglePaidOperation,
      operationId: "postToggleInstallmentSplitPaid",
      summary: "Marcar parcela de rateio como paga ou pendente (alias POST)",
    },
  },
};
