import { handleOpenApiSpecRequest } from "../../../server/docs/handlers";

export async function GET(request: Request): Promise<Response> {
  return handleOpenApiSpecRequest(request);
}
