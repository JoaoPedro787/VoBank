import { getDashboardService } from "../../server/dashboard/services";
import { requireAuth } from "../../server/auth/middleware/auth.middleware";
import { withRequestLogging } from "../../server/shared/logger";
import { apiSuccessWithEtag, handleApiError } from "../../server/shared/utils/api-response";

export async function GET(request: Request): Promise<Response> {
  return withRequestLogging("dashboard", request, async ({ log, setUserId }) => {
    try {
      const authUser = requireAuth(request, log);
      setUserId(authUser.userId);
      const url = new URL(request.url);
      const monthParam = url.searchParams.get("month");
      const yearParam = url.searchParams.get("year");
      const refDateParam = url.searchParams.get("referenceDate");

      const dashboardService = getDashboardService();
      const result = await dashboardService.getMonthlySummary(authUser.userId, {
        month: monthParam ? parseInt(monthParam, 10) : undefined,
        year: yearParam ? parseInt(yearParam, 10) : undefined,
        referenceDate: refDateParam || undefined,
      });

      return apiSuccessWithEtag(request, result, 200);
    } catch (error) {
      return handleApiError(error, log);
    }
  });
}
