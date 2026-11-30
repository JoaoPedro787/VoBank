import { clearApiEtagCache, configureApiAuth, resetApiAuth } from "@/shared/lib/api-client";
import { dashboardApiService } from "../services/dashboard-api.service";

describe("dashboardApiService", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    clearApiEtagCache();
    configureApiAuth({ getToken: () => "fake-token" });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    clearApiEtagCache();
    resetApiAuth();
  });

  it("should get dashboard summary successfully without query params", async () => {
    const mockSummary = {
      month: 10,
      year: 2026,
      totalCommitted: 500,
      totalPaid: 200,
      totalPending: 300,
      totalOverdue: 0,
      installmentsCount: 3,
      byPerson: [],
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => mockSummary,
    } as unknown as Response);

    const result = await dashboardApiService.getSummary();
    expect(result).toEqual(mockSummary);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/dashboard"),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer fake-token" }),
      }),
    );
  });

  it("should pass month and year query parameters when provided", async () => {
    const mockSummary = {
      month: 11,
      year: 2026,
      totalCommitted: 150,
      totalPaid: 150,
      totalPending: 0,
      totalOverdue: 0,
      installmentsCount: 1,
      byPerson: [],
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => mockSummary,
    } as unknown as Response);

    const result = await dashboardApiService.getSummary(11, 2026);
    expect(result).toEqual(mockSummary);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/dashboard?month=11&year=2026"),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer fake-token" }),
      }),
    );
  });

  it("should throw error when API returns failure", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      headers: new Headers(),
      json: async () => ({ error: "Erro ao carregar dados do dashboard" }),
    } as unknown as Response);

    await expect(dashboardApiService.getSummary()).rejects.toThrow(
      "Erro ao carregar dados do dashboard",
    );
  });
});
