import { clearApiEtagCache, configureApiAuth, resetApiAuth } from "@/shared/lib/api-client";
import { purchasesApiService } from "../services/purchases-api.service";

describe("purchasesApiService", () => {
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

  it("should list purchases successfully", async () => {
    const mockPurchases = [
      {
        id: "p1",
        description: "Supermercado",
        totalAmount: "300",
        purchaseDate: "2025-05-10T12:00:00Z",
        paymentMethod: "credit",
        totalInstallments: 3,
        installments: [],
      },
    ];

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => mockPurchases,
    } as unknown as Response);

    const result = await purchasesApiService.list();
    expect(result).toEqual(mockPurchases);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/purchases"),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer fake-token" }),
      }),
    );
  });

  it("should list purchases with query filter parameters", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => [],
    } as unknown as Response);

    await purchasesApiService.list({
      month: 3,
      year: 2026,
      creditCardId: "c1",
      personId: "p1",
      search: "mercado",
    });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringMatching(
        /\/api\/purchases\?month=3&year=2026&creditCardId=c1&personId=p1&search=mercado/,
      ),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer fake-token" }),
      }),
    );
  });

  it("should create a purchase successfully", async () => {
    const mockCreated = {
      id: "p1",
      description: "Notebook",
      totalAmount: "3000",
      purchaseDate: "2025-05-10T12:00:00Z",
      paymentMethod: "credit",
      totalInstallments: 10,
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers(),
      json: async () => mockCreated,
    } as unknown as Response);

    const result = await purchasesApiService.create({
      description: "Notebook",
      totalAmount: 3000,
      purchaseDate: new Date(),
      paymentMethod: "credit",
      creditCardId: "c1",
      totalInstallments: 10,
    });

    expect(result).toEqual(mockCreated);
  });

  it("should update a purchase successfully", async () => {
    const mockUpdated = {
      id: "p1",
      description: "Notebook Gamer",
      totalAmount: "3000",
      purchaseDate: "2025-05-15T12:00:00Z",
      paymentMethod: "credit",
      totalInstallments: 10,
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => mockUpdated,
    } as unknown as Response);

    const result = await purchasesApiService.update("p1", {
      description: "Notebook Gamer",
      purchaseDate: new Date("2025-05-15T12:00:00Z"),
    });

    expect(result).toEqual(mockUpdated);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/purchases/p1"),
      expect.objectContaining({
        method: "PUT",
        headers: expect.objectContaining({
          Authorization: "Bearer fake-token",
          "Content-Type": "application/json",
        }),
      }),
    );
  });

  it("should toggle installment split paid successfully", async () => {
    const mockUpdatedSplit = {
      id: "s1",
      installmentId: "i1",
      isPaid: true,
      paidAt: "2025-05-10T12:00:00Z",
      amount: "100",
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => mockUpdatedSplit,
    } as unknown as Response);

    const result = await purchasesApiService.toggleSplitPaid("s1", true);
    expect(result).toEqual(mockUpdatedSplit);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/installments/s1/toggle-paid"),
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ isPaid: true }),
      }),
    );
  });

  it("should throw error when API returns failure", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      headers: new Headers(),
      json: async () => ({ error: "Erro de validação" }),
    } as unknown as Response);

    await expect(
      purchasesApiService.create({
        description: "Falha",
        totalAmount: 10,
        purchaseDate: new Date(),
        paymentMethod: "cash",
      }),
    ).rejects.toThrow("Erro de validação");
  });
});
