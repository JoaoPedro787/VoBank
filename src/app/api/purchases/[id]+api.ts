import { getPurchasesService } from "../../../server/purchases/services";
import { requireAuth } from "../../../server/auth/middleware/auth.middleware";
import { withRequestLogging } from "../../../server/shared/logger";
import {
  apiSuccess,
  apiSuccessWithEtag,
  handleApiError,
} from "../../../server/shared/utils/api-response";

type RouteContext = { params?: { id?: string } } | { id?: string };

function extractId(request: Request, contextOrParams?: RouteContext): string {
  if (contextOrParams) {
    if ("params" in contextOrParams && contextOrParams.params?.id) {
      return contextOrParams.params.id;
    }
    if ("id" in contextOrParams && contextOrParams.id) {
      return contextOrParams.id;
    }
  }
  const url = new URL(request.url);
  const segments = url.pathname.split("/").filter(Boolean);
  return segments[segments.length - 1] || "";
}

export async function GET(request: Request, contextOrParams?: RouteContext): Promise<Response> {
  return withRequestLogging("purchases", request, async ({ log, setUserId }) => {
    try {
      const authUser = requireAuth(request, log);
      setUserId(authUser.userId);
      const id = extractId(request, contextOrParams);
      const purchasesService = getPurchasesService();
      const purchase = await purchasesService.getPurchase(id, authUser.userId);

      return apiSuccessWithEtag(request, purchase, 200);
    } catch (error) {
      return handleApiError(error, log);
    }
  });
}

export async function PUT(request: Request, contextOrParams?: RouteContext): Promise<Response> {
  return withRequestLogging("purchases", request, async ({ log, setUserId }) => {
    try {
      const authUser = requireAuth(request, log);
      setUserId(authUser.userId);
      const id = extractId(request, contextOrParams);
      const body = await request.json();
      const purchasesService = getPurchasesService();
      const updated = await purchasesService.updatePurchase(id, authUser.userId, body);

      return apiSuccess(updated, 200);
    } catch (error) {
      return handleApiError(error, log);
    }
  });
}

export async function DELETE(request: Request, contextOrParams?: RouteContext): Promise<Response> {
  return withRequestLogging("purchases", request, async ({ log, setUserId }) => {
    try {
      const authUser = requireAuth(request, log);
      setUserId(authUser.userId);
      const id = extractId(request, contextOrParams);
      const purchasesService = getPurchasesService();
      await purchasesService.deletePurchase(id, authUser.userId);

      return apiSuccess({ message: "Compra excluída com sucesso" }, 200);
    } catch (error) {
      return handleApiError(error, log);
    }
  });
}
