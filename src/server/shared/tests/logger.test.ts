import {
  createLogger,
  createMemoryTransport,
  jsonConsoleTransport,
  LOG_EVENTS,
  resolveDefaultLogFormat,
  resolveDefaultLogLevel,
} from "../logger";

describe("Server Logger Abstraction (TDD)", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.restoreAllMocks();
  });

  it("should emit standardized LogEntry structure via memoryTransport", () => {
    const memory = createMemoryTransport();
    const log = createLogger({
      level: "debug",
      transport: memory.transport,
    });

    log.info(LOG_EVENTS.PURCHASE_CREATED, "Purchase created", {
      data: { purchaseId: "pur-1" },
    });

    expect(memory.entries).toHaveLength(1);
    const entry = memory.entries[0];
    expect(entry.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(entry.level).toBe("info");
    expect(entry.event).toBe("purchases.created");
    expect(entry.message).toBe("Purchase created");
    expect(entry.data).toEqual({ purchaseId: "pur-1" });
    expect(entry.context).toBeUndefined();
  });

  it("should filter logs below the configured minimum level", () => {
    const memory = createMemoryTransport();
    const log = createLogger({
      level: "warn",
      transport: memory.transport,
    });

    log.debug(LOG_EVENTS.HTTP_REQUEST_COMPLETED, "Debug msg");
    log.info(LOG_EVENTS.AUTH_LOGIN_SUCCESS, "Info msg");
    log.warn(LOG_EVENTS.AUTH_LOGIN_FAILED, "Warn msg");
    log.error(LOG_EVENTS.UNHANDLED_ERROR, "Error msg", { error: new Error("boom") });

    expect(memory.entries).toHaveLength(2);
    expect(memory.entries.map((e) => e.level)).toEqual(["warn", "error"]);
  });

  it("should merge context across nested child() calls without throwing on extend", () => {
    const memory = createMemoryTransport();
    const rootLog = createLogger({
      level: "debug",
      transport: memory.transport,
    });

    const featureLog = rootLog.child({ feature: "purchases" });
    const reqLog = featureLog.child({ requestId: "req-123" });
    const userReqLog = reqLog.child({ userId: "user-456" });

    userReqLog.info("purchases.split_rounded", "Split remainder added to owner", {
      data: { cents: 1, installments: 3 },
    });

    expect(memory.entries).toHaveLength(1);
    expect(memory.entries[0].context).toEqual({
      feature: "purchases",
      requestId: "req-123",
      userId: "user-456",
    });
    expect(memory.entries[0].event).toBe("purchases.split_rounded");
    expect(memory.entries[0].data).toEqual({ cents: 1, installments: 3 });
  });

  it("should automatically redact sensitive fields inside data", () => {
    const memory = createMemoryTransport();
    const log = createLogger({
      level: "debug",
      transport: memory.transport,
    });

    log.info(LOG_EVENTS.AUTH_LOGIN_SUCCESS, "Attempted payload", {
      data: {
        userId: "user-1",
        password: "secret-password",
        nested: { token: "jwt-123", authorization: "Bearer abc" },
      },
    });

    expect(memory.entries[0].data).toEqual({
      userId: "user-1",
      password: "[REDACTED]",
      nested: { token: "[REDACTED]", authorization: "[REDACTED]" },
    });
  });

  it("should output single-line JSON to appropriate console methods via jsonConsoleTransport", () => {
    const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    const log = createLogger({
      level: "debug",
      transport: jsonConsoleTransport,
      context: { feature: "auth" },
    });

    log.info(LOG_EVENTS.AUTH_LOGIN_SUCCESS, "User logged in");
    log.warn(LOG_EVENTS.AUTH_LOGIN_FAILED, "Login failed");
    log.error(LOG_EVENTS.UNHANDLED_ERROR, "Unhandled error", { error: new Error("fail") });

    expect(logSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledTimes(1);

    const parsedInfo = JSON.parse(logSpy.mock.calls[0][0] as string);
    expect(parsedInfo.level).toBe("info");
    expect(parsedInfo.event).toBe("auth.login.success");
    expect(parsedInfo.context).toEqual({ feature: "auth" });

    const parsedError = JSON.parse(errorSpy.mock.calls[0][0] as string);
    expect(parsedError.level).toBe("error");
    expect(parsedError.error.message).toBe("fail");
  });

  it("should resolve default level and format from environment variables", () => {
    delete process.env.LOG_LEVEL;
    delete process.env.LOG_FORMAT;
    delete process.env.APP_ENV;

    expect(resolveDefaultLogLevel()).toBe("info");
    expect(resolveDefaultLogFormat()).toBe("json");

    process.env.APP_ENV = "development";
    expect(resolveDefaultLogLevel()).toBe("debug");
    expect(resolveDefaultLogFormat()).toBe("pretty");

    process.env.LOG_LEVEL = "warn";
    process.env.LOG_FORMAT = "json";
    expect(resolveDefaultLogLevel()).toBe("warn");
    expect(resolveDefaultLogFormat()).toBe("json");
  });
});
