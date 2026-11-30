import { clearApiEtagCache, configureApiAuth, resetApiAuth } from "@/shared/lib/api-client";
import { creditCardsApiService } from "../services/credit-cards-api.service";

describe("creditCardsApiService", () => {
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

  it("should list credit cards successfully", async () => {
    const mockCards = [
      {
        id: "1",
        name: "Nubank",
        flag: "Mastercard",
        color: "#8A05BE",
        closingDay: 25,
        dueDay: 5,
        userId: "u1",
      },
    ];

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => mockCards,
    } as unknown as Response);

    const result = await creditCardsApiService.list();
    expect(result).toEqual(mockCards);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/cards"),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer fake-token" }),
      }),
    );
  });

  it("should create a credit card successfully", async () => {
    const newCard = {
      id: "1",
      name: "Nubank",
      flag: "Mastercard",
      color: "#8A05BE",
      closingDay: 25,
      dueDay: 5,
      userId: "u1",
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers(),
      json: async () => newCard,
    } as unknown as Response);

    const result = await creditCardsApiService.create({
      name: "Nubank",
      flag: "Mastercard",
      color: "#8A05BE",
      closingDay: 25,
      dueDay: 5,
    });

    expect(result).toEqual(newCard);
  });

  it("should throw error when create fails", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      headers: new Headers(),
      json: async () => ({ error: "Erro ao criar cartão" }),
    } as unknown as Response);

    await expect(
      creditCardsApiService.create({
        name: "",
        color: "#8A05BE",
        closingDay: 25,
        dueDay: 5,
      }),
    ).rejects.toThrow("Erro ao criar cartão");
  });

  it("should update a credit card successfully", async () => {
    const updated = {
      id: "1",
      name: "Nubank Gold",
      flag: "Mastercard",
      color: "#8A05BE",
      closingDay: 28,
      dueDay: 8,
      userId: "u1",
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => updated,
    } as unknown as Response);

    const result = await creditCardsApiService.update("1", {
      name: "Nubank Gold",
      closingDay: 28,
      dueDay: 8,
    });

    expect(result).toEqual(updated);
  });

  it("should delete a credit card successfully", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ message: "Cartão removido com sucesso" }),
    } as unknown as Response);

    await expect(creditCardsApiService.delete("1")).resolves.toBeUndefined();
  });
});
