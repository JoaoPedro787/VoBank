import { OpenApiPathItem } from "../types";
import {
  bearerSecurity,
  conditionalGetResponses,
  defaultErrorResponses,
  etagResponseHeaders,
  ifNoneMatchHeaderParameter,
} from "./shared";

export const authPaths: Record<string, OpenApiPathItem> = {
  "/api/auth/register": {
    post: {
      tags: ["Auth"],
      summary: "Cadastrar novo usuário",
      operationId: "registerUser",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/RegisterRequest" },
          },
        },
      },
      responses: {
        "201": {
          description: "Usuário criado e autenticado com sucesso",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AuthResponse" },
            },
          },
        },
        "400": { $ref: "#/components/responses/BadRequest" },
        "409": { $ref: "#/components/responses/Conflict" },
        "500": { $ref: "#/components/responses/InternalServerError" },
      },
    },
  },
  "/api/auth/login": {
    post: {
      tags: ["Auth"],
      summary: "Autenticar usuário e gerar JWT",
      operationId: "loginUser",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/LoginRequest" },
          },
        },
      },
      responses: {
        "200": {
          description: "Login realizado com sucesso",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AuthResponse" },
            },
          },
        },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalServerError" },
      },
    },
  },
  "/api/auth/me": {
    get: {
      tags: ["Auth"],
      summary: "Obter perfil do usuário autenticado",
      operationId: "getAuthProfile",
      security: bearerSecurity,
      parameters: [ifNoneMatchHeaderParameter],
      responses: {
        "200": {
          description: "Dados do usuário autenticado",
          headers: etagResponseHeaders,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UserResponse" },
            },
          },
        },
        ...conditionalGetResponses,
        "404": { $ref: "#/components/responses/NotFound" },
        ...defaultErrorResponses,
      },
    },
  },
};
