import { NotFoundError } from "../errors/app-error";
import { redactSensitive, serializeError } from "../logger/redact";

describe("Logger Redaction & Error Serialization (TDD)", () => {
  const originalAppEnv = process.env.APP_ENV;

  afterEach(() => {
    if (originalAppEnv === undefined) {
      delete process.env.APP_ENV;
    } else {
      process.env.APP_ENV = originalAppEnv;
    }
  });

  describe("redactSensitive", () => {
    it("should recursively mask sensitive keys without mutating the original object", () => {
      const original = {
        userId: "user-1",
        password: "123",
        passwordHash: "hash",
        token: "tok",
        authorization: "Bearer xyz",
        jwt: "jwt-val",
        secret: "sec",
        databaseUrl: "postgres://...",
        nested: {
          access_token: "acc",
          "refresh-token": "ref",
          safeField: "keep-me",
        },
        items: [{ token: "arr-tok", id: "1" }],
      };

      const redacted = redactSensitive(original) as typeof original;

      expect(redacted).toEqual({
        userId: "user-1",
        password: "[REDACTED]",
        passwordHash: "[REDACTED]",
        token: "[REDACTED]",
        authorization: "[REDACTED]",
        jwt: "[REDACTED]",
        secret: "[REDACTED]",
        databaseUrl: "[REDACTED]",
        nested: {
          access_token: "[REDACTED]",
          "refresh-token": "[REDACTED]",
          safeField: "keep-me",
        },
        items: [{ token: "[REDACTED]", id: "1" }],
      });

      expect(original.password).toBe("123");
      expect(original.nested.access_token).toBe("acc");
    });

    it("should handle circular references and Date objects safely", () => {
      const date = new Date("2026-11-29T12:00:00.000Z");
      const obj: Record<string, unknown> = { createdAt: date };
      obj.self = obj;

      const redacted = redactSensitive(obj) as Record<string, unknown>;
      expect(redacted.createdAt).toBe("2026-11-29T12:00:00.000Z");
      expect(redacted.self).toBe("[Circular]");
    });
  });

  describe("serializeError", () => {
    it("should extract name, message, statusCode and stack for AppError in development", () => {
      process.env.APP_ENV = "development";
      const err = new NotFoundError("Cartão não encontrado");

      const serialized = serializeError(err);
      expect(serialized.name).toBe("Error");
      expect(serialized.message).toBe("Cartão não encontrado");
      expect(serialized.statusCode).toBe(404);
      expect(serialized.stack).toBeDefined();
    });

    it("should omit stack trace in production", () => {
      process.env.APP_ENV = "production";
      const err = new Error("Internal database failure");

      const serialized = serializeError(err);
      expect(serialized.name).toBe("Error");
      expect(serialized.message).toBe("Internal database failure");
      expect(serialized.stack).toBeUndefined();
    });

    it("should handle non-Error thrown values safely", () => {
      expect(serializeError("plain failure")).toEqual({
        name: "NonErrorThrown",
        message: "plain failure",
      });

      expect(serializeError({ reason: "bad", secret: "123" })).toEqual({
        name: "NonErrorThrown",
        message: JSON.stringify({ reason: "bad", secret: "[REDACTED]" }),
      });
    });
  });
});
