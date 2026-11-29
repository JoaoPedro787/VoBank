import { handleSwaggerUiRequest } from "../../server/docs/handlers";

export async function GET(): Promise<Response> {
  return handleSwaggerUiRequest();
}
