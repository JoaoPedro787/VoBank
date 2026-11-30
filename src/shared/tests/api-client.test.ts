import {
  apiClient,
  ApiError,
  clearApiEtagCache,
  configureApiAuth,
  getApiEtagCacheSize,
  resetApiAuth,
} from "../lib/api-client";

describe("apiClient (Auth, ETag Cache, Timeout & Error Handling)", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    clearApiEtagCache();
    resetApiAuth();
    configureApiAuth({ getToken: () => "token-user-a" });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    clearApiEtagCache();
    resetApiAuth();
  });

  describe("Authentication interceptor", () => {
    it("should inject Authorization Bearer header from synchronous or async tokenProvider", async () => {
      configureApiAuth({ getToken: async () => "async-jwt-token" });

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ ok: true }),
      } as unknown as Response);

      const res = await apiClient.get<{ ok: boolean }>("/api/cards");
      expect(res).toEqual({ ok: true });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/cards"),
        expect.objectContaining({
          method: "GET",
          headers: expect.objectContaining({
            Authorization: "Bearer async-jwt-token",
          }),
        }),
      );
    });

    it("should throw ApiError 401 when token is missing for authenticated requests", async () => {
      configureApiAuth({ getToken: () => null });
      global.fetch = jest.fn();

      await expect(apiClient.get("/api/cards")).rejects.toMatchObject({
        name: "ApiError",
        status: 401,
        code: "UNAUTHORIZED",
        message: "Usuário não autenticado",
      });
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it("should bypass auth check when requiresAuth is false", async () => {
      configureApiAuth({ getToken: () => null });
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ token: "new-jwt" }),
      } as unknown as Response);

      const result = await apiClient.post<{ token: string }>(
        "/api/auth/login",
        { email: "a@b.com", password: "123" },
        { requiresAuth: false },
      );

      expect(result).toEqual({ token: "new-jwt" });
      const fetchInit = (global.fetch as jest.Mock).mock.calls[0][1] as RequestInit;
      expect((fetchInit.headers as Record<string, string>).Authorization).toBeUndefined();
    });

    it("should trigger onUnauthorized callback when authenticated route returns 401", async () => {
      const onUnauthorized = jest.fn();
      configureApiAuth({
        getToken: () => "expired-token",
        onUnauthorized,
      });

      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 401,
        headers: new Headers(),
        json: async () => ({ error: "Token expirado" }),
      } as unknown as Response);

      await expect(apiClient.get("/api/auth/me")).rejects.toMatchObject({
        status: 401,
        code: "UNAUTHORIZED",
        message: "Token expirado",
      });
      expect(onUnauthorized).toHaveBeenCalledTimes(1);
    });
  });

  describe("ETag & 304 Not Modified cache", () => {
    it("should store ETag on 200, send If-None-Match on next GET, and reuse object reference on 304 without calling json()", async () => {
      const payload = [{ id: "c1", name: "Nubank" }];
      const jsonFirst = jest.fn().mockResolvedValue(payload);
      const jsonSecond = jest.fn();

      global.fetch = jest
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: new Headers({ ETag: 'W/"28-aaa111"' }),
          json: jsonFirst,
        } as unknown as Response)
        .mockResolvedValueOnce({
          ok: false,
          status: 304,
          headers: new Headers({ ETag: 'W/"28-aaa111"' }),
          json: jsonSecond,
        } as unknown as Response);

      const first = await apiClient.get<typeof payload>("/api/cards");
      const second = await apiClient.get<typeof payload>("/api/cards");

      expect(first).toBe(payload);
      expect(second).toBe(first);
      expect(jsonFirst).toHaveBeenCalledTimes(1);
      expect(jsonSecond).not.toHaveBeenCalled();

      const secondHeaders = (global.fetch as jest.Mock).mock.calls[1][1].headers as Record<
        string,
        string
      >;
      expect(secondHeaders["If-None-Match"]).toBe('W/"28-aaa111"');
    });

    it("should update cached payload and ETag when server responds 200 with newer ETag", async () => {
      const payloadV1 = [{ id: "1", name: "Ana" }];
      const payloadV2 = [{ id: "1", name: "Ana Clara" }];

      global.fetch = jest
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: new Headers({ ETag: 'W/"10-v1"' }),
          json: async () => payloadV1,
        } as unknown as Response)
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: new Headers({ ETag: 'W/"16-v2"' }),
          json: async () => payloadV2,
        } as unknown as Response)
        .mockResolvedValueOnce({
          ok: false,
          status: 304,
          headers: new Headers({ ETag: 'W/"16-v2"' }),
          json: jest.fn(),
        } as unknown as Response);

      const v1 = await apiClient.get("/api/people");
      const v2 = await apiClient.get("/api/people");
      const v2Cached = await apiClient.get("/api/people");

      expect(v1).toEqual(payloadV1);
      expect(v2).toEqual(payloadV2);
      expect(v2Cached).toBe(v2);

      const thirdHeaders = (global.fetch as jest.Mock).mock.calls[2][1].headers as Record<
        string,
        string
      >;
      expect(thirdHeaders["If-None-Match"]).toBe('W/"16-v2"');
    });

    it("should isolate ETag entries per token and clear cache on clearApiEtagCache()", async () => {
      const userAData = [{ id: "a" }];
      const userBData = [{ id: "b" }];

      global.fetch = jest
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: new Headers({ ETag: 'W/"10-a"' }),
          json: async () => userAData,
        } as unknown as Response)
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: new Headers({ ETag: 'W/"10-b"' }),
          json: async () => userBData,
        } as unknown as Response);

      configureApiAuth({ getToken: () => "token-a" });
      await apiClient.get("/api/cards");

      configureApiAuth({ getToken: () => "token-b" });
      await apiClient.get("/api/cards");

      const secondHeaders = (global.fetch as jest.Mock).mock.calls[1][1].headers as Record<
        string,
        string
      >;
      expect(secondHeaders["If-None-Match"]).toBeUndefined();
      expect(getApiEtagCacheSize()).toBe(2);

      clearApiEtagCache();
      expect(getApiEtagCacheSize()).toBe(0);
    });

    it("should enforce bounded LRU eviction at MAX_ETAG_ENTRIES (100)", async () => {
      global.fetch = jest.fn().mockImplementation(async (url: string) => ({
        ok: true,
        status: 200,
        headers: new Headers({ ETag: `W/"1-${url.length}"` }),
        json: async () => ({ url }),
      }));

      for (let i = 0; i < 105; i += 1) {
        await apiClient.get(`/api/items/${i}`);
      }

      expect(getApiEtagCacheSize()).toBe(100);
    });

    it("should fallback cleanly without If-None-Match if an unexpected 304 occurs with empty cache", async () => {
      const fallbackData = { ok: true };
      global.fetch = jest
        .fn()
        .mockResolvedValueOnce({
          ok: false,
          status: 304,
          headers: new Headers(),
          json: jest.fn(),
        } as unknown as Response)
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: new Headers({ ETag: 'W/"11-fresh"' }),
          json: async () => fallbackData,
        } as unknown as Response);

      const res = await apiClient.get("/api/dashboard");
      expect(res).toEqual(fallbackData);
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
  });

  describe("Timeout, network errors & HTTP error masking", () => {
    it("should reject with ApiError TIMEOUT when request exceeds timeoutMs", async () => {
      global.fetch = jest.fn().mockImplementation(
        (_url: string, init: RequestInit) =>
          new Promise((_resolve, reject) => {
            init.signal?.addEventListener("abort", () => {
              reject(new Error("Aborted"));
            });
          }),
      );

      await expect(apiClient.get("/api/dashboard", { timeoutMs: 20 })).rejects.toMatchObject({
        name: "ApiError",
        status: 408,
        code: "TIMEOUT",
      });
    });

    it("should reject with ApiError NETWORK_ERROR when fetch rejects due to offline/network failure", async () => {
      global.fetch = jest.fn().mockRejectedValue(new TypeError("Network request failed"));

      await expect(apiClient.get("/api/cards")).rejects.toMatchObject({
        name: "ApiError",
        status: 0,
        code: "NETWORK_ERROR",
      });
    });

    it("should mask internal 5xx error messages while preserving status code", async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 500,
        headers: new Headers(),
        json: async () => ({ error: "stack trace sql syntax leak" }),
      } as unknown as Response);

      try {
        await apiClient.get("/api/people", { fallbackErrorMessage: "Erro ao carregar pessoas" });
        throw new Error("Expected rejection");
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError);
        expect((error as ApiError).status).toBe(500);
        expect((error as ApiError).message).toBe("Erro ao carregar pessoas");
      }
    });

    it("should preserve server validation message on 4xx responses", async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 400,
        headers: new Headers(),
        json: async () => ({ error: "Nome é obrigatório" }),
      } as unknown as Response);

      await expect(apiClient.post("/api/people", { name: "" })).rejects.toMatchObject({
        status: 400,
        code: "HTTP_ERROR",
        message: "Nome é obrigatório",
      });
    });
  });
});
