import { getAuthService } from "../../../server/auth/services";
import { requireAuth } from "../../../server/auth/middleware/auth.middleware";
import { withRequestLogging } from "../../../server/shared/logger";
import { apiSuccessWithEtag, handleApiError } from "../../../server/shared/utils/api-response";

export async function GET(request: Request): Promise<Response> {
  return withRequestLogging("auth", request, async ({ log, setUserId }) => {
    try {
      const authUser = requireAuth(request, log);
      setUserId(authUser.userId);
      const authService = getAuthService();
      const profile = await authService.getProfile(authUser.userId);

      return apiSuccessWithEtag(request, profile, 200);
    } catch (error) {
      return handleApiError(error, log);
    }
  });
}
