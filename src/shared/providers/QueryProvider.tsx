import * as React from "react";
import { AppState, AppStateStatus, Platform } from "react-native";
import { focusManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { appQueryClient } from "@/shared/lib/query-client";

interface QueryProviderProps {
  children: React.ReactNode;
  client?: QueryClient;
}

export function QueryProvider({ children, client = appQueryClient }: QueryProviderProps) {
  React.useEffect(() => {
    if (Platform.OS === "web") {
      return undefined;
    }

    const handleAppStateChange = (status: AppStateStatus) => {
      focusManager.setFocused(status === "active");
    };

    const subscription = AppState.addEventListener("change", handleAppStateChange);
    return () => {
      subscription.remove();
    };
  }, []);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
