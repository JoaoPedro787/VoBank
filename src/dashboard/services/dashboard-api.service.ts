import { apiClient } from "@/shared/lib/api-client";
import { DashboardResponseClient } from "../types/dashboard.types";

export const dashboardApiService = {
  async getSummary(
    month?: number,
    year?: number,
    signal?: AbortSignal,
  ): Promise<DashboardResponseClient> {
    const params = new URLSearchParams();
    if (month) params.append("month", String(month));
    if (year) params.append("year", String(year));

    const queryString = params.toString() ? `?${params.toString()}` : "";
    return apiClient.get<DashboardResponseClient>(`/api/dashboard${queryString}`, {
      signal,
      fallbackErrorMessage: "Erro ao carregar dados do dashboard",
    });
  },
};
