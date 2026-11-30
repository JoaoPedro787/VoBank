import { z } from "zod";
import { apiSuccess, apiSuccessWithEtag, handleApiError } from "../utils/api-response";
import { createLogger, createMemoryTransport, LOG_EVENTS } from "../logger";
import {
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
} from "../errors/app-error";

describe("API Response Utilities (TDD Unit Tests)", () => {
  describe("apiSuccess", () => {
    it("should return Response with default status 200 and JSON body", async () => {
      const data = { message: "ok", count: 42 };
      const response = apiSuccess(data);

      expect(response.status).toBe(200);
      expect(response.headers.get("Content-Type")).toContain("application/json");

      const json = await response.json();
      expect(json).toEqual(data);
    });

    it("should support custom HTTP status codes (e.g., 201 Created)", async () => {
      const data = { id: "new-resource" };
      const response = apiSuccess(data, 201);

      expect(response.status).toBe(201);
      const json = await response.json();
      expect(json).toEqual(data);
    });
  });

  describe("apiSuccessWithEtag", () => {
    it("should return 200 with ETag, private Cache-Control and Vary headers when If-None-Match is absent", async () => {
      const data = { id: "card-1", name: "Nubank" };
      const request = new Request("http://localhost:8081/api/cards");

      const response = apiSuccessWithEtag(request, data);

      expect(response.status).toBe(200);
      expect(response.headers.get("Content-Type")).toContain("application/json");
      expect(response.headers.get("ETag")).toMatch(/^W\/"\d+-[0-9a-f]{32}"$/);
      expect(response.headers.get("Cache-Control")).toBe("private, no-cache");
      expect(response.headers.get("Vary")).toBe("Authorization");

      const json = await response.json();
      expect(json).toEqual(data);
    });

    it("should return 304 Not Modified with empty body when If-None-Match matches", async () => {
      const data = { items: [1, 2, 3] };
      const firstResponse = apiSuccessWithEtag(
        new Request("http://localhost:8081/api/dashboard"),
        data,
      );
      const etag = firstResponse.headers.get("ETag")!;

      const secondResponse = apiSuccessWithEtag(
        new Request("http://localhost:8081/api/dashboard", {
          headers: { "If-None-Match": etag },
        }),
        data,
      );

      expect(secondResponse.status).toBe(304);
      expect(secondResponse.headers.get("ETag")).toBe(etag);
      expect(secondResponse.headers.get("Cache-Control")).toBe("private, no-cache");
      expect(secondResponse.headers.get("Vary")).toBe("Authorization");
      expect(await secondResponse.text()).toBe("");
    });

    it("should return 200 with new ETag when payload changes", async () => {
      const initialResponse = apiSuccessWithEtag(new Request("http://localhost:8081/api/people"), [
        { id: "1", name: "Ana" },
      ]);
      const oldEtag = initialResponse.headers.get("ETag")!;

      const updatedPayload = [{ id: "1", name: "Ana Clara" }];
      const nextResponse = apiSuccessWithEtag(
        new Request("http://localhost:8081/api/people", {
          headers: { "If-None-Match": oldEtag },
        }),
        updatedPayload,
      );

      expect(nextResponse.status).toBe(200);
      const newEtag = nextResponse.headers.get("ETag");
      expect(newEtag).toBeTruthy();
      expect(newEtag).not.toBe(oldEtag);
      expect(await nextResponse.json()).toEqual(updatedPayload);
    });
  });

  describe("handleApiError", () => {
    it("should format ZodError into 400 with error message and details array", async () => {
      const testSchema = z.object({
        name: z.string().min(3, "Nome muito curto"),
        email: z.string().email("E-mail inválido"),
      });

      let zodError: unknown;
      try {
        testSchema.parse({ name: "a", email: "invalid" });
      } catch (err) {
        zodError = err;
      }

      const memory = createMemoryTransport();
      const testLogger = createLogger({ level: "debug", transport: memory.transport });

      const response = handleApiError(zodError, testLogger);
      expect(response.status).toBe(400);

      const json = await response.json();
      expect(json.error).toBe("Dados de requisição inválidos");
      expect(Array.isArray(json.details)).toBe(true);
      expect(json.details.length).toBe(2);
      expect(json.details[0].path).toBe("name");
      expect(json.details[1].path).toBe("email");

      expect(memory.entries).toHaveLength(1);
      expect(memory.entries[0].level).toBe("warn");
      expect(memory.entries[0].event).toBe(LOG_EVENTS.VALIDATION_FAILED);
      expect(memory.entries[0].data).toEqual({ paths: ["name", "email"] });
    });

    it("should format AppError into respective status code and message", async () => {
      const errors = [
        { err: new BadRequestError("Payload incorreto"), expectedStatus: 400 },
        { err: new UnauthorizedError("Não autorizado"), expectedStatus: 401 },
        { err: new ForbiddenError("Acesso negado"), expectedStatus: 403 },
        { err: new NotFoundError("Recurso não encontrado"), expectedStatus: 404 },
        { err: new ConflictError("Já existente"), expectedStatus: 409 },
      ];

      for (const { err, expectedStatus } of errors) {
        const response = handleApiError(err);
        expect(response.status).toBe(expectedStatus);

        const json = await response.json();
        expect(json.error).toBe(err.message);
      }
    });

    it("should format unexpected errors into 500 internal server error and log UNHANDLED_ERROR", async () => {
      const memory = createMemoryTransport();
      const testLogger = createLogger({ level: "debug", transport: memory.transport });

      const genericError = new Error("Something broke internally");
      const response = handleApiError(genericError, testLogger);

      expect(response.status).toBe(500);
      const json = await response.json();
      expect(json.error).toBe("Erro interno do servidor");

      expect(memory.entries).toHaveLength(1);
      expect(memory.entries[0].level).toBe("error");
      expect(memory.entries[0].event).toBe(LOG_EVENTS.UNHANDLED_ERROR);
      expect(memory.entries[0].error?.message).toBe("Something broke internally");
    });
  });
});
