import { getPeopleService } from "../../server/people/services";
import { requireAuth } from "../../server/auth/middleware/auth.middleware";
import { withRequestLogging } from "../../server/shared/logger";
import {
  apiSuccess,
  apiSuccessWithEtag,
  handleApiError,
} from "../../server/shared/utils/api-response";

export async function GET(request: Request): Promise<Response> {
  return withRequestLogging("people", request, async ({ log, setUserId }) => {
    try {
      const authUser = requireAuth(request, log);
      setUserId(authUser.userId);
      const peopleService = getPeopleService();
      const people = await peopleService.listPeople(authUser.userId);

      return apiSuccessWithEtag(request, people, 200);
    } catch (error) {
      return handleApiError(error, log);
    }
  });
}

export async function POST(request: Request): Promise<Response> {
  return withRequestLogging("people", request, async ({ log, setUserId }) => {
    try {
      const authUser = requireAuth(request, log);
      setUserId(authUser.userId);
      const body = await request.json();
      const peopleService = getPeopleService();
      const created = await peopleService.createPerson(authUser.userId, body);

      return apiSuccess(created, 201);
    } catch (error) {
      return handleApiError(error, log);
    }
  });
}
