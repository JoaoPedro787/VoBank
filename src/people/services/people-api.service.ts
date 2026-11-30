import { apiClient } from "@/shared/lib/api-client";
import { Person, CreatePersonData, UpdatePersonData } from "../types/people.types";

export const peopleApiService = {
  async list(signal?: AbortSignal): Promise<Person[]> {
    return apiClient.get<Person[]>("/api/people", {
      signal,
      fallbackErrorMessage: "Erro ao carregar pessoas",
    });
  },

  async create(data: CreatePersonData): Promise<Person> {
    return apiClient.post<Person>("/api/people", data, {
      fallbackErrorMessage: "Erro ao criar pessoa",
    });
  },

  async update(id: string, data: UpdatePersonData): Promise<Person> {
    return apiClient.put<Person>(`/api/people/${id}`, data, {
      fallbackErrorMessage: "Erro ao atualizar pessoa",
    });
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/people/${id}`, {
      fallbackErrorMessage: "Erro ao excluir pessoa",
    });
  },
};
