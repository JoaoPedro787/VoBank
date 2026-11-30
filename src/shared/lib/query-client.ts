import { QueryClient } from "@tanstack/react-query";
import { ApiError, clearApiEtagCache } from "./api-client";

export const QUERY_STALE_TIME_MS = 1000 * 60 * 2;
export const QUERY_GC_TIME_MS = 1000 * 60 * 15;
export const MAX_QUERY_RETRIES = 2;

// TODO: Não ter botão de tentar novamente quando der erro de conexão do usuário;
// já deixar automaticamente tentando reestabelecer conexão.
// Enquanto não tiver conexão, deixar o skeleton ir rodando.
/**
 * Retries transient network, timeout, and 5xx errors while skipping 4xx client errors.
 */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_QUERY_RETRIES) {
    return false;
  }

  if (error instanceof ApiError) {
    if (error.status >= 400 && error.status < 500 && error.code !== "TIMEOUT") {
      return false;
    }
  }

  return true;
}

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_STALE_TIME_MS,
        gcTime: QUERY_GC_TIME_MS,
        refetchOnReconnect: true,
        refetchOnWindowFocus: true,
        retry: shouldRetryQuery,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export const appQueryClient = createAppQueryClient();

export function resetAllClientCaches(queryClient: QueryClient = appQueryClient): void {
  queryClient.clear();
  clearApiEtagCache();
}
