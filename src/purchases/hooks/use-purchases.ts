import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/auth/hooks/use-auth";
import { notificationService } from "@/notifications/services/notification.service";
import { queryKeys } from "@/shared/lib/query-keys";
import { purchasesApiService } from "../services/purchases-api.service";
import {
  CreatePurchaseData,
  InstallmentSplitClient,
  ListPurchasesFilters,
  PurchaseClient,
  UpdatePurchaseData,
} from "../types/purchases.types";

const EMPTY_PURCHASES: PurchaseClient[] = [];

interface UsePurchasesOptions {
  enabled?: boolean;
}

export function usePurchases(initialFilters?: ListPurchasesFilters, options?: UsePurchasesOptions) {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [filters, setFilters] = React.useState<ListPurchasesFilters | undefined>(initialFilters);

  const isQueryEnabled = Boolean(token) && (options?.enabled ?? true);

  const purchasesQuery = useQuery({
    queryKey: queryKeys.purchases.list(filters),
    queryFn: ({ signal }) => purchasesApiService.list(filters, signal),
    enabled: isQueryEnabled,
  });

  const createMutation = useMutation({
    mutationFn: (data: CreatePurchaseData) => purchasesApiService.create(data),
    onSuccess: async (created) => {
      queryClient.setQueryData<PurchaseClient[]>(queryKeys.purchases.list({}), (prev = []) => [
        created,
        ...prev,
      ]);

      await notificationService.schedulePurchaseNotifications(created);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.purchases.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePurchaseData }) =>
      purchasesApiService.update(id, data),
    onSuccess: async (updated, { id }) => {
      queryClient.setQueriesData<PurchaseClient[] | PurchaseClient>(
        { queryKey: queryKeys.purchases.all },
        (prev) => {
          if (Array.isArray(prev)) {
            return prev.map((p) => (p.id === id ? updated : p));
          }
          return prev;
        },
      );

      await notificationService.schedulePurchaseNotifications(updated);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.purchases.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => purchasesApiService.delete(id),
    onSuccess: async (_result, id) => {
      queryClient.setQueriesData<PurchaseClient[] | PurchaseClient>(
        { queryKey: queryKeys.purchases.all },
        (prev) => {
          if (Array.isArray(prev)) {
            return prev.filter((p) => p.id !== id);
          }
          return prev;
        },
      );

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.purchases.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });

  const toggleSplitMutation = useMutation({
    mutationFn: ({ splitId, isPaid }: { splitId: string; isPaid: boolean }) =>
      purchasesApiService.toggleSplitPaid(splitId, isPaid),
    onSuccess: async (updatedSplit, { splitId }) => {
      queryClient.setQueriesData<PurchaseClient[] | PurchaseClient>(
        { queryKey: queryKeys.purchases.all },
        (prev) => {
          if (!Array.isArray(prev)) return prev;
          return prev.map((purchase) => ({
            ...purchase,
            installments: purchase.installments.map((inst) => ({
              ...inst,
              splits: inst.splits.map((split) =>
                split.id === splitId
                  ? {
                      ...split,
                      isPaid: updatedSplit.isPaid,
                      paidAt: updatedSplit.paidAt,
                    }
                  : split,
              ),
            })),
          }));
        },
      );

      if (updatedSplit.isPaid) {
        await notificationService.cancelSplitNotifications(splitId);
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.purchases.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });

  const fetchPurchases = React.useCallback(
    async (overrideFilters?: ListPurchasesFilters) => {
      if (!token) return;
      if (overrideFilters !== undefined) {
        setFilters(overrideFilters);
        await queryClient.fetchQuery({
          queryKey: queryKeys.purchases.list(overrideFilters),
          queryFn: ({ signal }) => purchasesApiService.list(overrideFilters, signal),
        });
        return;
      }
      await purchasesQuery.refetch();
    },
    [token, queryClient, purchasesQuery.refetch],
  );

  const createPurchase = React.useCallback(
    (data: CreatePurchaseData): Promise<PurchaseClient> => createMutation.mutateAsync(data),
    [createMutation.mutateAsync],
  );

  const updatePurchase = React.useCallback(
    (id: string, data: UpdatePurchaseData): Promise<PurchaseClient> =>
      updateMutation.mutateAsync({ id, data }),
    [updateMutation.mutateAsync],
  );

  const deletePurchase = React.useCallback(
    (id: string): Promise<void> => deleteMutation.mutateAsync(id),
    [deleteMutation.mutateAsync],
  );

  const toggleSplitPaid = React.useCallback(
    (splitId: string, isPaid: boolean): Promise<InstallmentSplitClient> =>
      toggleSplitMutation.mutateAsync({ splitId, isPaid }),
    [toggleSplitMutation.mutateAsync],
  );

  return {
    purchases: purchasesQuery.data ?? EMPTY_PURCHASES,
    isLoading: purchasesQuery.isLoading,
    isRefetching: purchasesQuery.isRefetching,
    error: purchasesQuery.error ? purchasesQuery.error.message : null,
    filters,
    setFilters,
    fetchPurchases,
    createPurchase,
    updatePurchase,
    deletePurchase,
    toggleSplitPaid,
  };
}
