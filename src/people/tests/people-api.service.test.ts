import { clearApiEtagCache, configureApiAuth, resetApiAuth } from "@/shared/lib/api-client";
import { peopleApiService } from "../services/people-api.service";

describe("peopleApiService", () => {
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

  it("should list people successfully", async () => {
    const mockPeople = [
      { id: "1", name: "Lucas", color: "#3B82F6", userId: "u1" },
      { id: "2", name: "Maria", color: "#EC4899", userId: "u1" },
    ];

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => mockPeople,
    } as unknown as Response);

    const result = await peopleApiService.list();
    expect(result).toEqual(mockPeople);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/people"),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer fake-token" }),
      }),
    );
  });

  it("should create a person successfully", async () => {
    const newPerson = { id: "1", name: "Lucas", color: "#3B82F6", userId: "u1" };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers(),
      json: async () => newPerson,
    } as unknown as Response);

    const result = await peopleApiService.create({
      name: "Lucas",
      color: "#3B82F6",
    });

    expect(result).toEqual(newPerson);
  });

  it("should throw error when create fails", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      headers: new Headers(),
      json: async () => ({ error: "Erro ao criar pessoa" }),
    } as unknown as Response);

    await expect(peopleApiService.create({ name: "", color: "#3B82F6" })).rejects.toThrow(
      "Erro ao criar pessoa",
    );
  });

  it("should update a person successfully", async () => {
    const updated = { id: "1", name: "Lucas Fernandes", color: "#3B82F6", userId: "u1" };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => updated,
    } as unknown as Response);

    const result = await peopleApiService.update("1", {
      name: "Lucas Fernandes",
    });

    expect(result).toEqual(updated);
  });

  it("should delete a person successfully", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ message: "Pessoa removida com sucesso" }),
    } as unknown as Response);

    await expect(peopleApiService.delete("1")).resolves.toBeUndefined();
  });
});
