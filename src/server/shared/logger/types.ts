export const LOG_LEVELS = ["debug", "info", "warn", "error"] as const;
export type LogLevel = (typeof LOG_LEVELS)[number];

export const LOG_LEVEL_SEVERITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

export type LogFormat = "json" | "pretty";

export type LogFeature =
  "auth" | "credit-cards" | "people" | "purchases" | "dashboard" | "docs" | "db" | "http";

export const LOG_EVENTS = {
  HTTP_REQUEST_COMPLETED: "http.request.completed",
  HTTP_REQUEST_FAILED: "http.request.failed",
  AUTH_REGISTER_SUCCESS: "auth.register.success",
  AUTH_LOGIN_SUCCESS: "auth.login.success",
  AUTH_LOGIN_FAILED: "auth.login.failed",
  AUTH_TOKEN_INVALID: "auth.token.invalid",
  CARD_CREATED: "cards.created",
  CARD_UPDATED: "cards.updated",
  CARD_DELETED: "cards.deleted",
  PERSON_CREATED: "people.created",
  PERSON_UPDATED: "people.updated",
  PERSON_DELETED: "people.deleted",
  PURCHASE_CREATED: "purchases.created",
  PURCHASE_UPDATED: "purchases.updated",
  PURCHASE_DELETED: "purchases.deleted",
  INSTALLMENT_TOGGLED: "installments.toggled",
  VALIDATION_FAILED: "validation.failed",
  DB_CONNECTION_FAILED: "db.connection.failed",
  UNHANDLED_ERROR: "error.unhandled",
} as const;

export type KnownLogEvent = (typeof LOG_EVENTS)[keyof typeof LOG_EVENTS];

/**
 * Allows one-off feature-scoped events without modifying LOG_EVENTS.
 * Must follow the "<feature>.<action>" naming pattern.
 */
export type CustomLogEvent = `${LogFeature}.${string}`;

export type LogEvent = KnownLogEvent | CustomLogEvent;

export interface LogContext {
  feature?: LogFeature;
  requestId?: string;
  userId?: string;
}

export interface HttpLogInfo {
  method: string;
  path: string;
  status?: number;
  durationMs?: number;
}

export interface SerializedError {
  name: string;
  message: string;
  statusCode?: number;
  stack?: string;
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  event: LogEvent;
  message: string;
  context?: LogContext;
  http?: HttpLogInfo;
  error?: SerializedError;
  data?: Record<string, unknown>;
}

export type LogFields = Partial<Pick<LogEntry, "http" | "data">> & {
  error?: unknown;
};

/**
 * Common server-side Logger abstraction.
 * Feature modules and routes depend only on this interface, never on the underlying logging library.
 */
export interface Logger {
  debug(event: LogEvent, message: string, fields?: LogFields): void;
  info(event: LogEvent, message: string, fields?: LogFields): void;
  warn(event: LogEvent, message: string, fields?: LogFields): void;
  error(event: LogEvent, message: string, fields?: LogFields): void;
  child(context: LogContext): Logger;
}
