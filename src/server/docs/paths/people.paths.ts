import { OpenApiOperation, OpenApiPathItem } from "../types";
import {
  bearerSecurity,
  conditionalGetResponses,
  defaultErrorResponses,
  etagResponseHeaders,
  idPathParameter,
  ifNoneMatchHeaderParameter,
} from "./shared";

const personIdParam = idPathParameter("UUID da pessoa");

const updatePersonOperation: OpenApiOperation = {
  tags: ["People"],
  summary: "Atualizar pessoa",
  operationId: "updatePerson",
  security: bearerSecurity,
  parameters: [personIdParam],
  requestBody: {
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/UpdatePersonRequest" },
      },
    },
  },
  responses: {
    "200": {
      description: "Pessoa atualizada",
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/PersonResponse" },
        },
      },
    },
    "400": { $ref: "#/components/responses/BadRequest" },
    "404": { $ref: "#/components/responses/NotFound" },
    ...defaultErrorResponses,
  },
};

export const peoplePaths: Record<string, OpenApiPathItem> = {
  "/api/people": {
    get: {
      tags: ["People"],
      summary: "Listar pessoas do usuário",
      operationId: "listPeople",
      security: bearerSecurity,
      parameters: [ifNoneMatchHeaderParameter],
      responses: {
        "200": {
          description: "Lista de pessoas cadastradas",
          headers: etagResponseHeaders,
          content: {
            "application/json": {
              schema: {
                type: "array",
                items: { $ref: "#/components/schemas/PersonResponse" },
              },
            },
          },
        },
        ...conditionalGetResponses,
        ...defaultErrorResponses,
      },
    },
    post: {
      tags: ["People"],
      summary: "Cadastrar pessoa",
      operationId: "createPerson",
      security: bearerSecurity,
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/CreatePersonRequest" },
          },
        },
      },
      responses: {
        "201": {
          description: "Pessoa criada com sucesso",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PersonResponse" },
            },
          },
        },
        "400": { $ref: "#/components/responses/BadRequest" },
        ...defaultErrorResponses,
      },
    },
  },
  "/api/people/{id}": {
    get: {
      tags: ["People"],
      summary: "Buscar pessoa por ID",
      operationId: "getPerson",
      security: bearerSecurity,
      parameters: [personIdParam, ifNoneMatchHeaderParameter],
      responses: {
        "200": {
          description: "Dados da pessoa",
          headers: etagResponseHeaders,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PersonResponse" },
            },
          },
        },
        ...conditionalGetResponses,
        "404": { $ref: "#/components/responses/NotFound" },
        ...defaultErrorResponses,
      },
    },
    put: updatePersonOperation,
    patch: {
      ...updatePersonOperation,
      operationId: "patchPerson",
      summary: "Atualizar parcialmente pessoa",
    },
    delete: {
      tags: ["People"],
      summary: "Remover pessoa",
      operationId: "deletePerson",
      security: bearerSecurity,
      parameters: [personIdParam],
      responses: {
        "200": {
          description: "Pessoa removida com sucesso",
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
