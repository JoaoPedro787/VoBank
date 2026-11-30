import { OpenApiHeader, OpenApiParameter, OpenApiPathItem } from "../types";

export const bearerSecurity = [{ bearerAuth: [] }];

export const ifNoneMatchHeaderParameter: OpenApiParameter = {
  name: "If-None-Match",
  in: "header",
  required: false,
  description: "Weak ETag em cache para validação condicional (`304 Not Modified`)",
  schema: { type: "string" },
};

export const requestIdResponseHeader: OpenApiHeader = {
  description: "Identificador de correlação da requisição para rastreamento nos logs do servidor",
  schema: { type: "string", example: "b1c2d3e4-5f6a-47b8-9c0d-1e2f3a4b5c6d" },
};

export const etagResponseHeaders: Record<string, OpenApiHeader> = {
  "x-request-id": requestIdResponseHeader,
  ETag: {
    description: "Weak ETag do payload serializado",
    schema: { type: "string", example: 'W/"128-9f86d081884c7d659a2feaa0c55ad015"' },
  },
  "Cache-Control": {
    description: "Política de cache privada exigindo revalidação",
    schema: { type: "string", example: "private, no-cache" },
  },
  Vary: {
    description: "Separação de cache por token Authorization",
    schema: { type: "string", example: "Authorization" },
  },
};

export const conditionalGetResponses: Record<string, { $ref: string }> = {
  "304": { $ref: "#/components/responses/NotModified" },
};

export function idPathParameter(description: string): OpenApiParameter {
  return {
    name: "id",
    in: "path",
    required: true,
    description,
    schema: { type: "string", format: "uuid" },
  };
}

export const defaultErrorResponses: Pick<OpenApiPathItem, "get">["get"] extends infer T
  ? T extends { responses: infer R }
    ? R
    : never
  : never = {
  "401": { $ref: "#/components/responses/Unauthorized" },
  "500": { $ref: "#/components/responses/InternalServerError" },
};
