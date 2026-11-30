import { apiClient } from "@/shared/lib/api-client";
import {
  PurchaseClient,
  CreatePurchaseData,
  UpdatePurchaseData,
  InstallmentSplitClient,
  ListPurchasesFilters,
} from "../types/purchases.types";

export const purchasesApiService = {
  async list(filters?: ListPurchasesFilters, signal?: AbortSignal): Promise<PurchaseClient[]> {
    const queryParams = new URLSearchParams();
    if (filters?.month !== undefined) queryParams.append("month", String(filters.month));
    if (filters?.year !== undefined) queryParams.append("year", String(filters.year));
    if (filters?.creditCardId) queryParams.append("creditCardId", filters.creditCardId);
    if (filters?.personId) queryParams.append("personId", filters.personId);
    if (filters?.search) queryParams.append("search", filters.search);

    const queryString = queryParams.toString();
    const path = `/api/purchases${queryString ? `?${queryString}` : ""}`;
    return apiClient.get<PurchaseClient[]>(path, {
      signal,
      fallbackErrorMessage: "Erro ao carregar compras",
    });
  },

  async get(id: string, signal?: AbortSignal): Promise<PurchaseClient> {
    return apiClient.get<PurchaseClient>(`/api/purchases/${id}`, {
      signal,
      fallbackErrorMessage: "Erro ao carregar detalhes da compra",
    });
  },

  async create(data: CreatePurchaseData): Promise<PurchaseClient> {
    return apiClient.post<PurchaseClient>("/api/purchases", data, {
      fallbackErrorMessage: "Erro ao registrar compra",
    });
  },

  async update(id: string, data: UpdatePurchaseData): Promise<PurchaseClient> {
    return apiClient.put<PurchaseClient>(`/api/purchases/${id}`, data, {
      fallbackErrorMessage: "Erro ao atualizar compra",
    });
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/purchases/${id}`, {
      fallbackErrorMessage: "Erro ao excluir compra",
    });
  },

  async toggleSplitPaid(splitId: string, isPaid: boolean): Promise<InstallmentSplitClient> {
    return apiClient.patch<InstallmentSplitClient>(
      `/api/installments/${splitId}/toggle-paid`,
      { isPaid },
      {
        fallbackErrorMessage: "Erro ao atualizar pagamento da parcela",
      },
    );
  },
};
