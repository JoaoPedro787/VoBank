import { logger as defaultLogger } from "./singleton";
import { LOG_EVENTS, LogFeature, Logger } from "./types";
import { handleApiError } from "../utils/api-response";

export interface RequestLoggingContext {
  requestId: string;
  log: Logger;
  setUserId: (userId: string) => void;
}

function generateRequestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function attachRequestIdHeader(response: Response, requestId: string): Response {
  try {
    response.headers.set("x-request-id", requestId);
    return response;
  } catch {
    const headers = new Headers(response.headers);
    headers.set("x-request-id", requestId);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }
}

function logHttpOutcome(
  log: Logger,
  method: string,
  path: string,
  status: number,
  durationMs: number,
): void {
  const message = `${method} ${path} ${status}`;
  const http = { method, path, status, durationMs };

  if (status >= 500) {
    log.error(LOG_EVENTS.HTTP_REQUEST_FAILED, message, { http });
  } else if (status >= 400) {
    log.warn(LOG_EVENTS.HTTP_REQUEST_COMPLETED, message, { http });
  } else {
    log.info(LOG_EVENTS.HTTP_REQUEST_COMPLETED, message, { http });
  }
}

/**
 * Wraps an Expo API Route handler to provide request correlation (x-request-id),
 * execution timing, and standardized HTTP completion/failure logging.
 */
export async function withRequestLogging(
  feature: LogFeature,
  request: Request,
  handler: (ctx: RequestLoggingContext) => Promise<Response>,
  baseLogger: Logger = defaultLogger,
): Promise<Response> {
  const incomingRequestId = request.headers.get("x-request-id")?.trim();
  const requestId = incomingRequestId || generateRequestId();

  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  let userId: string | undefined;
  const requestLogger = baseLogger.child({ feature, requestId });
  const startMs = Date.now();

  const setUserId = (id: string) => {
    userId = id;
  };

  try {
    const response = await handler({
      requestId,
      log: requestLogger,
      setUserId,
    });

    const durationMs = Date.now() - startMs;
    const finalLogger = userId ? requestLogger.child({ userId }) : requestLogger;
    logHttpOutcome(finalLogger, method, path, response.status, durationMs);

    return attachRequestIdHeader(response, requestId);
  } catch (error) {
    const durationMs = Date.now() - startMs;
    const finalLogger = userId ? requestLogger.child({ userId }) : requestLogger;
    const errorResponse = handleApiError(error, finalLogger);
    logHttpOutcome(finalLogger, method, path, errorResponse.status, durationMs);

    return attachRequestIdHeader(errorResponse, requestId);
  }
}
