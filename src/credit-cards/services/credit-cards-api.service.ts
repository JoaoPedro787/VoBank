import { apiClient } from "@/shared/lib/api-client";
import {
  CreditCard,
  CreateCreditCardData,
  UpdateCreditCardData,
} from "../types/credit-cards.types";

export const creditCardsApiService = {
  async list(signal?: AbortSignal): Promise<CreditCard[]> {
    return apiClient.get<CreditCard[]>("/api/cards", {
      signal,
      fallbackErrorMessage: "Erro ao carregar cartões",
    });
  },

  async create(data: CreateCreditCardData): Promise<CreditCard> {
    return apiClient.post<CreditCard>("/api/cards", data, {
      fallbackErrorMessage: "Erro ao criar cartão",
    });
  },

  async update(id: string, data: UpdateCreditCardData): Promise<CreditCard> {
    return apiClient.put<CreditCard>(`/api/cards/${id}`, data, {
      fallbackErrorMessage: "Erro ao atualizar cartão",
    });
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/cards/${id}`, {
      fallbackErrorMessage: "Erro ao excluir cartão",
    });
  },
};
