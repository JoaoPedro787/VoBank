import { OpenApiOperation, OpenApiPathItem } from "../types";
import {
  bearerSecurity,
  conditionalGetResponses,
  defaultErrorResponses,
  etagResponseHeaders,
  idPathParameter,
  ifNoneMatchHeaderParameter,
} from "./shared";

const cardIdParam = idPathParameter("UUID do cartão de crédito");

const updateCardOperation: OpenApiOperation = {
  tags: ["Credit Cards"],
  summary: "Atualizar cartão de crédito",
  operationId: "updateCreditCard",
  security: bearerSecurity,
  parameters: [cardIdParam],
  requestBody: {
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/UpdateCreditCardRequest" },
      },
    },
  },
  responses: {
    "200": {
      description: "Cartão atualizado",
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/CreditCardResponse" },
        },
      },
    },
    "400": { $ref: "#/components/responses/BadRequest" },
    "404": { $ref: "#/components/responses/NotFound" },
    ...defaultErrorResponses,
  },
};

export const creditCardsPaths: Record<string, OpenApiPathItem> = {
  "/api/cards": {
    get: {
      tags: ["Credit Cards"],
      summary: "Listar cartões de crédito",
      operationId: "listCreditCards",
      security: bearerSecurity,
      parameters: [ifNoneMatchHeaderParameter],
      responses: {
        "200": {
          description: "Lista de cartões de crédito do usuário",
          headers: etagResponseHeaders,
          content: {
            "application/json": {
              schema: {
                type: "array",
                items: { $ref: "#/components/schemas/CreditCardResponse" },
              },
            },
          },
        },
        ...conditionalGetResponses,
        ...defaultErrorResponses,
      },
    },
    post: {
      tags: ["Credit Cards"],
      summary: "Cadastrar cartão de crédito",
      operationId: "createCreditCard",
      security: bearerSecurity,
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/CreateCreditCardRequest" },
          },
        },
      },
      responses: {
        "201": {
          description: "Cartão criado com sucesso",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreditCardResponse" },
            },
          },
        },
        "400": { $ref: "#/components/responses/BadRequest" },
        ...defaultErrorResponses,
      },
    },
  },
  "/api/cards/{id}": {
    get: {
      tags: ["Credit Cards"],
      summary: "Buscar cartão por ID",
      operationId: "getCreditCard",
      security: bearerSecurity,
      parameters: [cardIdParam, ifNoneMatchHeaderParameter],
      responses: {
        "200": {
          description: "Dados do cartão de crédito",
          headers: etagResponseHeaders,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreditCardResponse" },
            },
          },
        },
        ...conditionalGetResponses,
        "404": { $ref: "#/components/responses/NotFound" },
        ...defaultErrorResponses,
      },
    },
    put: updateCardOperation,
    patch: {
      ...updateCardOperation,
      operationId: "patchCreditCard",
      summary: "Atualizar parcialmente cartão de crédito",
    },
    delete: {
      tags: ["Credit Cards"],
      summary: "Remover cartão de crédito",
      operationId: "deleteCreditCard",
      security: bearerSecurity,
      parameters: [cardIdParam],
      responses: {
        "200": {
          description: "Cartão removido com sucesso",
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
};
