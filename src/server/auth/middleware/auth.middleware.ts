import { UnauthorizedError } from "../../shared/errors/app-error";
import { logger } from "../../shared/logger/singleton";
import { LOG_EVENTS, Logger } from "../../shared/logger/types";
import { verifyToken, TokenPayload } from "../utils/jwt";

export function getAuthUser(request: Request): TokenPayload | null {
  const authHeader = request.headers.get("authorization") || request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.substring(7).trim();
  if (!token) {
    return null;
  }

  return verifyToken(token);
}

export function requireAuth(
  request: Request,
  log: Logger = logger.child({ feature: "auth" }),
): TokenPayload {
  const user = getAuthUser(request);
  if (!user) {
    const authHeader = request.headers.get("authorization") || request.headers.get("Authorization");
    const reason = !authHeader
      ? "missing_header"
      : !authHeader.startsWith("Bearer ")
        ? "invalid_scheme"
        : "invalid_token";

    log.warn(LOG_EVENTS.AUTH_TOKEN_INVALID, "Authentication failed: missing or invalid token", {
      data: { reason },
    });
    throw new UnauthorizedError("Token de autenticação ausente ou inválido");
  }
  return user;
}
