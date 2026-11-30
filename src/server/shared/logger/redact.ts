import { AppError } from "../errors/app-error";
import { SerializedError } from "./types";

const SENSITIVE_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "authorization",
  "jwt",
  "secret",
  "databaseurl",
  "accesstoken",
  "refreshtoken",
]);

const REDACTED_VALUE = "[REDACTED]";

function isSensitiveKey(key: string): boolean {
  const normalized = key.replace(/[_-]/g, "").toLowerCase();
  return SENSITIVE_KEYS.has(normalized);
}

/**
 * Recursively masks sensitive keys (passwords, tokens, secrets, auth headers) in plain objects and arrays.
 */
export function redactSensitive(value: unknown, seen = new WeakSet<object>()): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value !== "object") {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (seen.has(value)) {
    return "[Circular]";
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => redactSensitive(item, seen));
  }

  const result: Record<string, unknown> = {};
  for (const [key, entryValue] of Object.entries(value)) {
    if (isSensitiveKey(key)) {
      result[key] = REDACTED_VALUE;
    } else {
      result[key] = redactSensitive(entryValue, seen);
    }
  }

  return result;
}

function shouldIncludeStackByDefault(): boolean {
  const appEnv = process.env.APP_ENV?.trim().toLowerCase();
  if (appEnv) {
    return appEnv === "development";
  }

  const nodeEnv = process.env.NODE_ENV?.trim().toLowerCase();
  return nodeEnv === "development" || nodeEnv === "test";
}

/**
 * Converts unknown thrown values into a safe, serializable error shape.
 * Stack traces are suppressed outside development/test environments.
 */
export function serializeError(
  error: unknown,
  includeStack = shouldIncludeStackByDefault(),
): SerializedError {
  if (error instanceof Error) {
    const serialized: SerializedError = {
      name: error.name || "Error",
      message: error.message || "Unexpected error",
    };

    if (error instanceof AppError) {
      serialized.statusCode = error.statusCode;
    } else {
      const maybeStatus = (error as { statusCode?: unknown }).statusCode;
      if (typeof maybeStatus === "number") {
        serialized.statusCode = maybeStatus;
      }
    }

    if (includeStack && error.stack) {
      serialized.stack = error.stack;
    }

    return serialized;
  }

  if (typeof error === "string") {
    return {
      name: "NonErrorThrown",
      message: error,
    };
  }

  let message = "Unknown non-error value thrown";
  try {
    message = JSON.stringify(redactSensitive(error)) ?? message;
  } catch {
    message = String(error);
  }

  return {
    name: "NonErrorThrown",
    message,
  };
}
