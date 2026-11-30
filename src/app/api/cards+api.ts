import { getCreditCardsService } from "../../server/credit-cards/services";
import { requireAuth } from "../../server/auth/middleware/auth.middleware";
import { withRequestLogging } from "../../server/shared/logger";
import {
  apiSuccess,
  apiSuccessWithEtag,
  handleApiError,
} from "../../server/shared/utils/api-response";

export async function GET(request: Request): Promise<Response> {
  return withRequestLogging("credit-cards", request, async ({ log, setUserId }) => {
    try {
      const authUser = requireAuth(request, log);
      setUserId(authUser.userId);
      const cardsService = getCreditCardsService();
      const cards = await cardsService.listCards(authUser.userId);

      return apiSuccessWithEtag(request, cards, 200);
    } catch (error) {
      return handleApiError(error, log);
    }
  });
}

export async function POST(request: Request): Promise<Response> {
  return withRequestLogging("credit-cards", request, async ({ log, setUserId }) => {
    try {
      const authUser = requireAuth(request, log);
      setUserId(authUser.userId);
      const body = await request.json();
      const cardsService = getCreditCardsService();
      const created = await cardsService.createCard(authUser.userId, body);

      return apiSuccess(created, 201);
    } catch (error) {
      return handleApiError(error, log);
    }
  });
}
