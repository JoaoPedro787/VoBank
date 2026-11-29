import { OpenApiParameter, OpenApiPathItem } from "../types";

export const bearerSecurity = [{ bearerAuth: [] }];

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
