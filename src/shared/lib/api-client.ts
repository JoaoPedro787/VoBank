import { getBaseApiUrl } from "./api-config";

export type ApiErrorCode = "TIMEOUT" | "NETWORK_ERROR" | "UNAUTHORIZED" | "HTTP_ERROR";

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;

  constructor(message: string, status: number, code: ApiErrorCode = "HTTP_ERROR") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export type TokenProvider = () => string | null | Promise<string | null>;
export type UnauthorizedHandler = () => void | Promise<void>;

export interface ApiAuthConfig {
  getToken: TokenProvider;
  onUnauthorized?: UnauthorizedHandler;
}

export interface ApiRequestOptions {
  requiresAuth?: boolean;
  signal?: AbortSignal;
  fallbackErrorMessage?: string;
  timeoutMs?: number;
}

interface EtagCacheEntry {
  etag: string;
  data: unknown;
}

const DEFAULT_TIMEOUT_MS = 10_000;
const MAX_ETAG_ENTRIES = 100;

let tokenProvider: TokenProvider = () => null;
let unauthorizedHandler: UnauthorizedHandler | undefined;

const etagCache = new Map<string, EtagCacheEntry>();

export function configureApiAuth(config: ApiAuthConfig): void {
  tokenProvider = config.getToken;
  unauthorizedHandler = config.onUnauthorized;
}

export function resetApiAuth(): void {
  tokenProvider = () => null;
  unauthorizedHandler = undefined;
}

export function clearApiEtagCache(): void {
  etagCache.clear();
}

export function getApiEtagCacheSize(): number {
  return etagCache.size;
}

function buildEtagCacheKey(token: string | null, url: string): string {
  return `${token ?? "public"}::${url}`;
}

function readEtagCache(key: string): EtagCacheEntry | undefined {
  const entry = etagCache.get(key);
  if (!entry) return undefined;

  // Refresh insertion order for LRU eviction.
  etagCache.delete(key);
  etagCache.set(key, entry);
  return entry;
}

function writeEtagCache(key: string, entry: EtagCacheEntry): void {
  if (etagCache.has(key)) {
    etagCache.delete(key);
  } else if (etagCache.size >= MAX_ETAG_ENTRIES) {
    const oldestKey = etagCache.keys().next().value;
    if (oldestKey !== undefined) {
      etagCache.delete(oldestKey);
    }
  }
  etagCache.set(key, entry);
}

async function resolveRequestAuth(requiresAuth: boolean): Promise<string | null> {
  if (!requiresAuth) return null;

  const token = await tokenProvider();
  if (!token) {
    throw new ApiError("Usuário não autenticado", 401, "UNAUTHORIZED");
  }
  return token;
}

async function parseErrorMessage(response: Response): Promise<string | undefined> {
  try {
    const payload = (await response.json()) as { error?: unknown } | null;
    if (payload && typeof payload.error === "string" && payload.error.trim().length > 0) {
      return payload.error;
    }
  } catch {
    // Ignore non-JSON error responses.
  }
  return undefined;
}

async function createHttpError(
  response: Response,
  requiresAuth: boolean,
  fallbackErrorMessage?: string,
): Promise<ApiError> {
  const status = typeof response.status === "number" ? response.status : 400;
  const serverMessage = await parseErrorMessage(response);

  if (status === 401 && requiresAuth) {
    try {
      await unauthorizedHandler?.();
    } catch {
      // Ignore errors from unauthorized cleanup handlers.
    }
    return new ApiError(
      serverMessage || fallbackErrorMessage || "Sessão expirada",
      401,
      "UNAUTHORIZED",
    );
  }

  if (status >= 500) {
    return new ApiError(
      fallbackErrorMessage || "Serviço temporariamente indisponível. Tente novamente.",
      status,
      "HTTP_ERROR",
    );
  }

  return new ApiError(
    serverMessage || fallbackErrorMessage || "Erro ao processar requisição",
    status,
    "HTTP_ERROR",
  );
}

async function executeFetch(
  url: string,
  init: RequestInit,
  externalSignal?: AbortSignal,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  if (externalSignal?.aborted) {
    throw externalSignal.reason ?? new Error("Aborted");
  }

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => {
    controller.abort(externalSignal?.reason);
  };

  if (externalSignal) {
    externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }

  const timerId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } catch (error) {
    if (timedOut) {
      throw new ApiError(
        "Tempo limite da requisição excedido. Verifique sua conexão.",
        408,
        "TIMEOUT",
      );
    }

    if (externalSignal?.aborted) {
      throw error;
    }

    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      "Não foi possível conectar ao servidor. Verifique sua conexão.",
      0,
      "NETWORK_ERROR",
    );
  } finally {
    clearTimeout(timerId);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

function getHeaderCaseInsensitive(response: Response, headerName: string): string | null {
  return response.headers?.get?.(headerName) ?? null;
}

async function requestGet<T>(
  path: string,
  options: ApiRequestOptions = {},
  bypassEtag = false,
): Promise<T> {
  const { requiresAuth = true, signal, fallbackErrorMessage, timeoutMs } = options;
  const token = await resolveRequestAuth(requiresAuth);
  const url = `${getBaseApiUrl()}${path}`;
  const cacheKey = buildEtagCacheKey(token, url);
  const cached = bypassEtag ? undefined : readEtagCache(cacheKey);

  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (cached) {
    headers["If-None-Match"] = cached.etag;
  }

  const response = await executeFetch(url, { method: "GET", headers }, signal, timeoutMs);

  if (response.status === 304) {
    if (cached) {
      const updatedEtag = getHeaderCaseInsensitive(response, "etag");
      if (updatedEtag) {
        writeEtagCache(cacheKey, { etag: updatedEtag, data: cached.data });
      }
      return cached.data as T;
    }

    if (!bypassEtag) {
      return requestGet<T>(path, options, true);
    }
  }

  if (!response.ok) {
    throw await createHttpError(response, requiresAuth, fallbackErrorMessage);
  }

  const data = (await response.json()) as T;
  const responseEtag = getHeaderCaseInsensitive(response, "etag");
  if (responseEtag) {
    writeEtagCache(cacheKey, { etag: responseEtag, data });
  }

  return data;
}

async function requestMutation<T>(
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { requiresAuth = true, signal, fallbackErrorMessage, timeoutMs } = options;
  const token = await resolveRequestAuth(requiresAuth);
  const url = `${getBaseApiUrl()}${path}`;

  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const hasBody = body !== undefined;
  if (hasBody) {
    headers["Content-Type"] = "application/json";
  }

  const response = await executeFetch(
    url,
    {
      method,
      headers,
      ...(hasBody ? { body: JSON.stringify(body) } : {}),
    },
    signal,
    timeoutMs,
  );

  if (!response.ok) {
    throw await createHttpError(response, requiresAuth, fallbackErrorMessage);
  }

  if (method === "DELETE" || response.status === 204) {
    await response.json().catch(() => undefined);
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const apiClient = {
  get<T>(path: string, options?: ApiRequestOptions): Promise<T> {
    return requestGet<T>(path, options);
  },

  post<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<T> {
    return requestMutation<T>("POST", path, body, options);
  },

  put<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<T> {
    return requestMutation<T>("PUT", path, body, options);
  },

  patch<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<T> {
    return requestMutation<T>("PATCH", path, body, options);
  },

  delete<T = void>(path: string, options?: ApiRequestOptions): Promise<T> {
    return requestMutation<T>("DELETE", path, undefined, options);
  },
};
