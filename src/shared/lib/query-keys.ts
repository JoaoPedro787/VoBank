import { ListPurchasesFilters } from "@/purchases/types/purchases.types";

export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: (token?: string | null) => [...queryKeys.auth.all, "me", token ?? "anonymous"] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
    summary: (month: number, year: number) =>
      [...queryKeys.dashboard.all, "summary", { month, year }] as const,
  },
  creditCards: {
    all: ["credit-cards"] as const,
    list: () => [...queryKeys.creditCards.all, "list"] as const,
    detail: (id: string) => [...queryKeys.creditCards.all, "detail", id] as const,
  },
  people: {
    all: ["people"] as const,
    list: () => [...queryKeys.people.all, "list"] as const,
    detail: (id: string) => [...queryKeys.people.all, "detail", id] as const,
  },
  purchases: {
    all: ["purchases"] as const,
    list: (filters?: ListPurchasesFilters) =>
      [...queryKeys.purchases.all, "list", filters ?? {}] as const,
    detail: (id: string) => [...queryKeys.purchases.all, "detail", id] as const,
  },
};
