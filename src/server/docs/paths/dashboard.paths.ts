import { OpenApiPathItem } from "../types";
import {
  bearerSecurity,
  conditionalGetResponses,
  defaultErrorResponses,
  etagResponseHeaders,
  ifNoneMatchHeaderParameter,
} from "./shared";

export const dashboardPaths: Record<string, OpenApiPathItem> = {
  "/api/dashboard": {
    get: {
      tags: ["Dashboard"],
      summary: "Obter resumo financeiro mensal por pessoa",
      operationId: "getMonthlyDashboard",
      security: bearerSecurity,
      parameters: [
        ifNoneMatchHeaderParameter,
        {
          name: "month",
          in: "query",
          required: false,
          description: "Mês de referência (1 a 12). Padrão: mês atual.",
          schema: { type: "integer", minimum: 1, maximum: 12 },
        },
        {
          name: "year",
          in: "query",
          required: false,
          description: "Ano de referência (2000 a 2100). Padrão: ano atual.",
          schema: { type: "integer", minimum: 2000, maximum: 2100 },
        },
        {
          name: "referenceDate",
          in: "query",
          required: false,
          description: "Data ISO usada para cálculo de atraso e fallback de mês/ano",
          schema: { type: "string", format: "date-time" },
        },
      ],
      responses: {
        "200": {
          description: "Resumo mensal consolidado e detalhado por pessoa",
          headers: etagResponseHeaders,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DashboardResponse" },
            },
          },
        },
        ...conditionalGetResponses,
        "400": { $ref: "#/components/responses/BadRequest" },
        ...defaultErrorResponses,
      },
    },
  },
};
