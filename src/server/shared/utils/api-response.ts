import { ZodError } from "zod";
import { AppError } from "../errors/app-error";
import { logger } from "../logger/singleton";
import { LOG_EVENTS, Logger } from "../logger/types";
import { generateWeakEtag, isEtagMatch } from "./etag";

export function apiSuccess<T>(data: T, status = 200): Response {
  return Response.json(data, {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export function apiSuccessWithEtag<T>(request: Request, data: T, status = 200): Response {
  const body = JSON.stringify(data);
  const etag = generateWeakEtag(body);
  const baseHeaders: Record<string, string> = {
    ETag: etag,
    "Cache-Control": "private, no-cache",
    Vary: "Authorization",
  };

  const ifNoneMatch = request.headers.get("if-none-match");
  if (isEtagMatch(ifNoneMatch, etag)) {
    return new Response(null, { status: 304, headers: baseHeaders });
  }

  return new Response(body, {
    status,
    headers: {
      ...baseHeaders,
      "Content-Type": "application/json",
    },
  });
}

export function handleApiError(error: unknown, log: Logger = logger): Response {
  if (error instanceof ZodError) {
    const issues = error.errors.map((err) => ({
      path: err.path.join("."),
      message: err.message,
    }));

    log.warn(LOG_EVENTS.VALIDATION_FAILED, "Request validation failed", {
      data: { paths: issues.map((issue) => issue.path) },
    });

    return Response.json(
      {
        error: "Dados de requisição inválidos",
        details: issues,
      },
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  if (error instanceof AppError) {
    return Response.json(
      { error: error.message },
      { status: error.statusCode, headers: { "Content-Type": "application/json" } },
    );
  }

  log.error(LOG_EVENTS.UNHANDLED_ERROR, "Unhandled API error", { error });
  return Response.json(
    { error: "Erro interno do servidor" },
    { status: 500, headers: { "Content-Type": "application/json" } },
  );
}
