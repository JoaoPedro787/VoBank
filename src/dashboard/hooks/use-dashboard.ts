import * as React from "react";
import {
  keepPreviousData,
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "@/auth/hooks/use-auth";
import { notificationService } from "@/notifications/services/notification.service";
import { purchasesApiService } from "@/purchases/services/purchases-api.service";
import { queryKeys } from "@/shared/lib/query-keys";
import { dashboardApiService } from "../services/dashboard-api.service";

interface ExecuteToggleSplitPaidParams {
  splitId: string;
  currentPaid: boolean;
  queryClient: QueryClient;
}

export async function executeToggleSplitPaid({
  splitId,
  currentPaid,
  queryClient,
}: ExecuteToggleSplitPaidParams): Promise<boolean> {
  const willBePaid = !currentPaid;
  await purchasesApiService.toggleSplitPaid(splitId, willBePaid);

  if (willBePaid) {
    await notificationService.cancelSplitNotifications(splitId);
  }

  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.purchases.all }),
  ]);

  return willBePaid;
}

export function useDashboard() {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const now = new Date();
  const [month, setMonth] = React.useState<number>(now.getMonth() + 1);
  const [year, setYear] = React.useState<number>(now.getFullYear());
  const [selectedPersonId, setSelectedPersonId] = React.useState<string | "all">("all");

  const dashboardQuery = useQuery({
    queryKey: queryKeys.dashboard.summary(month, year),
    queryFn: ({ signal }) => dashboardApiService.getSummary(month, year, signal),
    enabled: Boolean(token),
    placeholderData: keepPreviousData,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ splitId, currentPaid }: { splitId: string; currentPaid: boolean }) =>
      executeToggleSplitPaid({ splitId, currentPaid, queryClient }),
  });

  const fetchDashboard = React.useCallback(
    async (_targetMonth?: number, _targetYear?: number) => {
      if (!token) return;
      await dashboardQuery.refetch();
    },
    [token, dashboardQuery.refetch],
  );

  const nextMonth = React.useCallback(() => {
    if (month === 12) {
      setMonth(1);
      setYear((prev) => prev + 1);
    } else {
      setMonth((prev) => prev + 1);
    }
  }, [month]);

  const prevMonth = React.useCallback(() => {
    if (month === 1) {
      setMonth(12);
      setYear((prev) => prev - 1);
    } else {
      setMonth((prev) => prev - 1);
    }
  }, [month]);

  const toggleSplitPaid = React.useCallback(
    (splitId: string, currentPaid: boolean) => toggleMutation.mutateAsync({ splitId, currentPaid }),
    [toggleMutation.mutateAsync],
  );

  const setMonthYear = React.useCallback((newMonth: number, newYear: number) => {
    setMonth(newMonth);
    setYear(newYear);
  }, []);

  const error =
    toggleMutation.error?.message ?? (dashboardQuery.error ? dashboardQuery.error.message : null);

  return {
    month,
    year,
    data: dashboardQuery.data ?? null,
    isLoading: dashboardQuery.isLoading,
    isRefetching: dashboardQuery.isRefetching,
    error,
    selectedPersonId,
    setSelectedPersonId,
    fetchDashboard,
    nextMonth,
    prevMonth,
    setMonthYear,
    toggleSplitPaid,
  };
}
