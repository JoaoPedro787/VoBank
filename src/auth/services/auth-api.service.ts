import { apiClient } from "@/shared/lib/api-client";
import { AuthResponse, UserProfile } from "../types/auth.types";
import { RegisterUserInput, LoginUserInput } from "@/server/auth/schemas/auth.schema";

export const authApiService = {
  async register(data: RegisterUserInput): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>("/api/auth/register", data, {
      requiresAuth: false,
      fallbackErrorMessage: "Falha ao registrar usuário",
    });
  },

  async login(data: LoginUserInput): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>("/api/auth/login", data, {
      requiresAuth: false,
      fallbackErrorMessage: "Credenciais inválidas",
    });
  },

  async getMe(signal?: AbortSignal): Promise<UserProfile> {
    return apiClient.get<UserProfile>("/api/auth/me", {
      signal,
      fallbackErrorMessage: "Sessão expirada",
    });
  },
};
