import { executeToggleSplitPaid } from "@/dashboard/hooks/use-dashboard";
import { notificationService } from "@/notifications/services/notification.service";
import { purchasesApiService } from "@/purchases/services/purchases-api.service";
import {
  apiClient,
  ApiError,
  clearApiEtagCache,
  configureApiAuth,
  getApiEtagCacheSize,
  resetApiAuth,
} from "../lib/api-client";
import {
  createAppQueryClient,
  QUERY_GC_TIME_MS,
  QUERY_STALE_TIME_MS,
  resetAllClientCaches,
  shouldRetryQuery,
} from "../lib/query-client";
import { queryKeys } from "../lib/query-keys";

jest.mock("@/purchases/services/purchases-api.service", () => ({
  purchasesApiService: {
    toggleSplitPaid: jest.fn(),
  },
}));

jest.mock("@/notifications/services/notification.service", () => ({
  notificationService: {
    cancelSplitNotifications: jest.fn(),
  },
}));

describe("TanStack Query Client, Deduplication & Cross-Invalidation", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    clearApiEtagCache();
    configureApiAuth({ getToken: () => "valid-token" });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    clearApiEtagCache();
    resetApiAuth();
  });

  it("should configure expected staleTime (2m) and gcTime (15m) defaults", () => {
    const client = createAppQueryClient();
    const defaults = client.getDefaultOptions().queries;

    expect(defaults?.staleTime).toBe(QUERY_STALE_TIME_MS);
    expect(defaults?.gcTime).toBe(QUERY_GC_TIME_MS);
    expect(defaults?.refetchOnReconnect).toBe(true);
    expect(defaults?.refetchOnWindowFocus).toBe(true);
    client.clear();
  });

  describe("shouldRetryQuery", () => {
    it("should not retry 4xx HTTP errors except 408 timeout", () => {
      expect(shouldRetryQuery(0, new ApiError("Bad request", 400, "HTTP_ERROR"))).toBe(false);
      expect(shouldRetryQuery(0, new ApiError("Unauthorized", 401, "UNAUTHORIZED"))).toBe(false);
      expect(shouldRetryQuery(0, new ApiError("Not found", 404, "HTTP_ERROR"))).toBe(false);
      expect(shouldRetryQuery(0, new ApiError("Conflict", 409, "HTTP_ERROR"))).toBe(false);
    });

    it("should retry network, timeout and 5xx errors up to 2 failures", () => {
      expect(shouldRetryQuery(0, new ApiError("Timeout", 408, "TIMEOUT"))).toBe(true);
      expect(shouldRetryQuery(1, new ApiError("Offline", 0, "NETWORK_ERROR"))).toBe(true);
      expect(shouldRetryQuery(1, new ApiError("Server error", 503, "HTTP_ERROR"))).toBe(true);
      expect(shouldRetryQuery(2, new ApiError("Server error", 503, "HTTP_ERROR"))).toBe(false);
    });
  });

  it("should deduplicate concurrent fetches for the same query key", async () => {
    const client = createAppQueryClient();
    const queryFn = jest.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 15));
      return [{ id: "c1", name: "Nubank" }];
    });

    const [first, second] = await Promise.all([
      client.fetchQuery({ queryKey: queryKeys.creditCards.list(), queryFn }),
      client.fetchQuery({ queryKey: queryKeys.creditCards.list(), queryFn }),
    ]);

    expect(queryFn).toHaveBeenCalledTimes(1);
    expect(first).toBe(second);
    client.clear();
  });

  it("should cross-invalidate dashboard and purchases caches when executeToggleSplitPaid runs", async () => {
    const client = createAppQueryClient();
    client.setQueryData(queryKeys.dashboard.summary(11, 2026), { month: 11, year: 2026 });
    client.setQueryData(queryKeys.purchases.list({}), [{ id: "p1" }]);

    (purchasesApiService.toggleSplitPaid as jest.Mock).mockResolvedValueOnce({
      id: "split-1",
      isPaid: true,
    });

    const result = await executeToggleSplitPaid({
      splitId: "split-1",
      currentPaid: false,
      queryClient: client,
    });

    expect(result).toBe(true);
    expect(purchasesApiService.toggleSplitPaid).toHaveBeenCalledWith("split-1", true);
    expect(notificationService.cancelSplitNotifications).toHaveBeenCalledWith("split-1");

    const dashState = client.getQueryState(queryKeys.dashboard.summary(11, 2026));
    const purchasesState = client.getQueryState(queryKeys.purchases.list({}));
    expect(dashState?.isInvalidated).toBe(true);
    expect(purchasesState?.isInvalidated).toBe(true);
    client.clear();
  });

  it("should clear both TanStack Query cache and ETag cache on resetAllClientCaches", async () => {
    const client = createAppQueryClient();

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ ETag: 'W/"10-abc"' }),
      json: async () => [{ id: "p1" }],
    } as unknown as Response);

    const data = await apiClient.get("/api/people");
    client.setQueryData(queryKeys.people.list(), data);

    expect(getApiEtagCacheSize()).toBe(1);
    expect(client.getQueryData(queryKeys.people.list())).toEqual([{ id: "p1" }]);

    resetAllClientCaches(client);

    expect(getApiEtagCacheSize()).toBe(0);
    expect(client.getQueryData(queryKeys.people.list())).toBeUndefined();
  });
});
