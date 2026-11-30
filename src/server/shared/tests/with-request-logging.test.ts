import { createLogger, createMemoryTransport, LOG_EVENTS, withRequestLogging } from "../logger";
import { apiSuccess } from "../utils/api-response";

describe("withRequestLogging (TDD)", () => {
  it("should log info for 2xx responses, measure duration, and set x-request-id header", async () => {
    const memory = createMemoryTransport();
    const testLogger = createLogger({ level: "debug", transport: memory.transport });

    const request = new Request("http://localhost:8081/api/cards", { method: "GET" });
    const response = await withRequestLogging(
      "credit-cards",
      request,
      async ({ setUserId }) => {
        setUserId("user-123");
        return apiSuccess({ ok: true }, 200);
      },
      testLogger,
    );

    expect(response.status).toBe(200);
    const requestId = response.headers.get("x-request-id");
    expect(requestId).toBeTruthy();

    expect(memory.entries).toHaveLength(1);
    const entry = memory.entries[0];
    expect(entry.level).toBe("info");
    expect(entry.event).toBe(LOG_EVENTS.HTTP_REQUEST_COMPLETED);
    expect(entry.message).toBe("GET /api/cards 200");
    expect(entry.context).toEqual({
      feature: "credit-cards",
      requestId,
      userId: "user-123",
    });
    expect(entry.http).toMatchObject({
      method: "GET",
      path: "/api/cards",
      status: 200,
    });
    expect(typeof entry.http?.durationMs).toBe("number");
  });

  it("should reuse incoming x-request-id header and log warn for 4xx responses", async () => {
    const memory = createMemoryTransport();
    const testLogger = createLogger({ level: "debug", transport: memory.transport });

    const request = new Request("http://localhost:8081/api/auth/login", {
      method: "POST",
      headers: { "x-request-id": "client-req-99" },
    });

    const response = await withRequestLogging(
      "auth",
      request,
      async () => Response.json({ error: "Credenciais inválidas" }, { status: 401 }),
      testLogger,
    );

    expect(response.status).toBe(401);
    expect(response.headers.get("x-request-id")).toBe("client-req-99");
    expect(memory.entries[0].level).toBe("warn");
    expect(memory.entries[0].event).toBe(LOG_EVENTS.HTTP_REQUEST_COMPLETED);
    expect(memory.entries[0].context?.requestId).toBe("client-req-99");
  });

  it("should catch unexpected errors, return 500 with x-request-id, and log error", async () => {
    const memory = createMemoryTransport();
    const testLogger = createLogger({ level: "debug", transport: memory.transport });

    const request = new Request("http://localhost:8081/api/purchases", { method: "POST" });
    const response = await withRequestLogging(
      "purchases",
      request,
      async () => {
        throw new Error("Unexpected crash");
      },
      testLogger,
    );

    expect(response.status).toBe(500);
    expect(response.headers.get("x-request-id")).toBeTruthy();

    expect(memory.entries).toHaveLength(2);
    expect(memory.entries[0].event).toBe(LOG_EVENTS.UNHANDLED_ERROR);
    expect(memory.entries[0].level).toBe("error");
    expect(memory.entries[0].error?.message).toBe("Unexpected crash");

    expect(memory.entries[1].event).toBe(LOG_EVENTS.HTTP_REQUEST_FAILED);
    expect(memory.entries[1].level).toBe("error");
    expect(memory.entries[1].http?.status).toBe(500);
  });
});
