import { getAuthService } from "../../../server/auth/services";
import { withRequestLogging } from "../../../server/shared/logger";
import { apiSuccess, handleApiError } from "../../../server/shared/utils/api-response";

export async function POST(request: Request): Promise<Response> {
  return withRequestLogging("auth", request, async ({ log, setUserId }) => {
    try {
      const body = await request.json();
      const authService = getAuthService();
      const result = await authService.register(body);
      setUserId(result.user.id);

      return apiSuccess(result, 201);
    } catch (error) {
      return handleApiError(error, log);
    }
  });
}
