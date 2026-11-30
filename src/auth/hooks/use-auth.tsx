import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LoginUserInput, RegisterUserInput } from "@/server/auth/schemas/auth.schema";
import { ApiError, configureApiAuth } from "@/shared/lib/api-client";
import { resetAllClientCaches } from "@/shared/lib/query-client";
import { queryKeys } from "@/shared/lib/query-keys";
import { authApiService } from "../services/auth-api.service";
import { tokenService } from "../services/token.service";
import { UserProfile } from "../types/auth.types";

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginUserInput) => Promise<void>;
  register: (data: RegisterUserInput) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = React.useState<string | null>(null);
  const [isHydratingToken, setIsHydratingToken] = React.useState(true);
  const [isAuthMutating, setIsAuthMutating] = React.useState(false);

  const tokenRef = React.useRef<string | null>(token);
  tokenRef.current = token;

  const clearSession = React.useCallback(async () => {
    tokenRef.current = null;
    await tokenService.removeToken();
    setToken(null);
    resetAllClientCaches(queryClient);
  }, [queryClient]);

  const handleUnauthorized = React.useCallback(async () => {
    await clearSession();
  }, [clearSession]);

  React.useEffect(() => {
    configureApiAuth({
      getToken: () => tokenRef.current,
      onUnauthorized: handleUnauthorized,
    });
  }, [handleUnauthorized]);

  React.useEffect(() => {
    let active = true;

    async function hydrateStoredToken() {
      try {
        const storedToken = await tokenService.getToken();
        if (!active) return;

        if (storedToken) {
          tokenRef.current = storedToken;
          setToken(storedToken);
        }
      } catch {
        if (!active) return;
        tokenRef.current = null;
        await tokenService.removeToken();
        setToken(null);
      } finally {
        if (active) {
          setIsHydratingToken(false);
        }
      }
    }

    void hydrateStoredToken();

    return () => {
      active = false;
    };
  }, []);

  const meQuery = useQuery({
    queryKey: queryKeys.auth.me(token),
    queryFn: ({ signal }) => authApiService.getMe(signal),
    enabled: Boolean(token) && !isHydratingToken,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && (error.status === 401 || error.status === 404)) {
        return false;
      }
      return failureCount < 1;
    },
  });

  React.useEffect(() => {
    if (
      meQuery.error instanceof ApiError &&
      (meQuery.error.status === 401 || meQuery.error.status === 404)
    ) {
      void clearSession();
    }
  }, [meQuery.error, clearSession]);

  const login = React.useCallback(
    async (data: LoginUserInput) => {
      setIsAuthMutating(true);
      try {
        const response = await authApiService.login(data);
        await tokenService.saveToken(response.token);
        tokenRef.current = response.token;
        queryClient.setQueryData(queryKeys.auth.me(response.token), response.user);
        setToken(response.token);
      } finally {
        setIsAuthMutating(false);
      }
    },
    [queryClient],
  );

  const register = React.useCallback(
    async (data: RegisterUserInput) => {
      setIsAuthMutating(true);
      try {
        const response = await authApiService.register(data);
        await tokenService.saveToken(response.token);
        tokenRef.current = response.token;
        queryClient.setQueryData(queryKeys.auth.me(response.token), response.user);
        setToken(response.token);
      } finally {
        setIsAuthMutating(false);
      }
    },
    [queryClient],
  );

  const logout = React.useCallback(async () => {
    setIsAuthMutating(true);
    try {
      await clearSession();
    } finally {
      setIsAuthMutating(false);
    }
  }, [clearSession]);

  const user = token ? (meQuery.data ?? null) : null;
  const isLoading = isHydratingToken || isAuthMutating || (Boolean(token) && meQuery.isPending);

  const value = React.useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
    }),
    [user, token, isLoading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
