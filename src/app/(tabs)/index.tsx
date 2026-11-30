import * as React from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { router } from "expo-router";
import {
  CheckCircle,
  Clock,
  ShoppingBag,
  Users,
  Warning,
  WarningCircle,
} from "phosphor-react-native";
import { useAuth } from "@/auth/hooks/use-auth";
import { MonthSelector } from "@/dashboard/components/MonthSelector";
import { MonthlyMetricsCard } from "@/dashboard/components/MonthlyMetricsCard";
import { PersonSummaryCard } from "@/dashboard/components/PersonSummaryCard";
import { useDashboard } from "@/dashboard/hooks/use-dashboard";
import { DashboardSplitItemClient } from "@/dashboard/types/dashboard.types";
import { AnimatedScaleFade } from "@/shared/components/AnimatedScaleFade";
import { ConfirmationDialog } from "@/shared/components/ConfirmationDialog";
import { EmptyState } from "@/shared/components/EmptyState";
import { FloatingActionButton } from "@/shared/components/FloatingActionButton";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Text } from "@/shared/components/ui/text";
import { THEME } from "@/shared/constants/colors";
import { useTheme } from "@/shared/hooks/useTheme";
import { cn } from "@/shared/lib/utils";
import { formatBRL } from "@/shared/utils/currency";
import { hapticFeedback } from "@/shared/utils/haptics";
import { showToast } from "@/shared/utils/toast";

type DashboardSplitRow = DashboardSplitItemClient & {
  personName: string;
  personColor: string;
  isUser: boolean;
};

export default function HomeScreen() {
  const { isDark } = useTheme();
  const theme = THEME[isDark ? "dark" : "light"];
  const { user } = useAuth();
  const [pendingToggleSplit, setPendingToggleSplit] = React.useState<DashboardSplitRow | null>(
    null,
  );
  const [isConfirmingToggle, setIsConfirmingToggle] = React.useState(false);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const {
    month,
    year,
    data,
    isLoading,
    error,
    selectedPersonId,
    setSelectedPersonId,
    fetchDashboard,
    nextMonth,
    prevMonth,
    setMonthYear,
    toggleSplitPaid,
  } = useDashboard();

  const handleRefresh = React.useCallback(async () => {
    setIsRefreshing(true);
    try {
      await fetchDashboard(month, year);
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchDashboard, month, year]);

  const handleRequestToggleSplit = (item: DashboardSplitRow) => {
    void hapticFeedback.selection();
    setPendingToggleSplit(item);
  };

  const handleCloseConfirmDialog = () => {
    if (isConfirmingToggle) return;
    setPendingToggleSplit(null);
  };

  const handleConfirmToggleSplit = async () => {
    if (!pendingToggleSplit || isConfirmingToggle) return;
    setIsConfirmingToggle(true);
    try {
      const willBePaid = !pendingToggleSplit.isPaid;
      await toggleSplitPaid(pendingToggleSplit.id, pendingToggleSplit.isPaid);
      if (willBePaid) {
        void hapticFeedback.notificationSuccess();
        showToast.success("Parcela marcada como paga!");
      } else {
        showToast.success("Parcela marcada como pendente!");
      }
      setPendingToggleSplit(null);
    } catch (err: unknown) {
      void hapticFeedback.notificationError();
      showToast.error(
        "Erro ao atualizar status da parcela",
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setIsConfirmingToggle(false);
    }
  };

  // Coleta as parcelas filtradas com base na pessoa selecionada
  const activeSplits = React.useMemo(() => {
    if (!data) return [];

    if (selectedPersonId === "all") {
      const all: DashboardSplitRow[] = [];

      for (const p of data.byPerson) {
        for (const s of p.splits) {
          all.push({
            ...s,
            personName: p.name,
            personColor: p.color,
            isUser: p.isUser,
          });
        }
      }

      return all.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    }

    const selectedPerson = data.byPerson.find(
      (p) => (selectedPersonId === "user" && p.isUser) || p.personId === selectedPersonId,
    );

    if (!selectedPerson) return [];

    return selectedPerson.splits.map((s) => ({
      ...s,
      personName: selectedPerson.name,
      personColor: selectedPerson.color,
      isUser: selectedPerson.isUser,
    }));
  }, [data, selectedPersonId]);

  const firstName = user?.name?.trim().split(/\s+/)[0];
  const headerTitle = firstName ? `Olá, ${firstName}` : "VóBank";

  return (
    <View className="flex-1 bg-background">
      {/* Header Leve */}
      <ScreenHeader
        title={headerTitle}
        subtitle="Resumo de faturas e acertos"
        settingsTestID="home-header-settings"
      />

      {/* Erro */}
      {error ? (
        <Alert variant="destructive" icon={WarningCircle} className="mx-5 my-2 items-center">
          <View className="flex-row items-center justify-between gap-2">
            <AlertDescription className="flex-1 font-sans-medium">{error}</AlertDescription>
            <Button variant="ghost" size="sm" onPress={() => fetchDashboard(month, year)}>
              <Text className="text-xs text-destructive">Tentar de novo</Text>
            </Button>
          </View>
        </Alert>
      ) : null}

      {/* Conteúdo Principal */}
      {isLoading && !data ? (
        <View className="flex-1 gap-4 px-5 pt-2">
          <Skeleton className="h-12 w-full rounded-full" />
          <Skeleton className="h-44 w-full rounded-2xl" />
          <View className="flex-row gap-3">
            <Skeleton className="h-28 w-36 rounded-2xl" />
            <Skeleton className="h-28 w-48 rounded-2xl" />
          </View>
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </View>
      ) : (
        <FlatList
          data={activeSplits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 4,
            paddingBottom: 96,
            gap: 10,
            flexGrow: 1,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.primary}
              colors={[theme.primary]}
            />
          }
          ListHeaderComponent={
            <View className="mb-2 gap-5">
              {/* Seletor Mensal */}
              <MonthSelector
                month={month}
                year={year}
                onPrevMonth={prevMonth}
                onNextMonth={nextMonth}
                onSelectMonthYear={setMonthYear}
              />

              {/* Métricas Gerais Consolidadas */}
              {data ? <MonthlyMetricsCard data={data} /> : null}

              {/* Seletor de Pessoas (Mini Dashboard por Pessoa) */}
              {data && data.byPerson.length > 0 ? (
                <View className="gap-2.5">
                  <View className="flex-row items-center justify-between">
                    <Text variant="h4" className="text-base">
                      Por pessoa
                    </Text>
                    {selectedPersonId !== "all" ? (
                      <Pressable
                        onPress={() => setSelectedPersonId("all")}
                        className="rounded-full px-2 py-1 active:opacity-60"
                      >
                        <Text className="font-sans-semibold text-xs text-primary">Ver todos</Text>
                      </Pressable>
                    ) : null}
                  </View>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 10, paddingVertical: 2 }}
                  >
                    {/* Card "Todos" */}
                    <Pressable
                      onPress={() => setSelectedPersonId("all")}
                      className={cn(
                        "w-36 justify-between gap-3 rounded-2xl border p-3.5 active:scale-[0.98] active:opacity-85",
                        selectedPersonId === "all"
                          ? "border-primary bg-accent/60"
                          : "border-border bg-card",
                      )}
                    >
                      <View className="flex-row items-center gap-2">
                        <View className="h-8 w-8 items-center justify-center rounded-full bg-secondary">
                          <Icon
                            as={Users}
                            size={15}
                            className={
                              selectedPersonId === "all" ? "text-primary" : "text-muted-foreground"
                            }
                          />
                        </View>
                        <Text
                          className={cn(
                            "font-sans-bold text-sm",
                            selectedPersonId === "all" ? "text-primary" : "text-foreground",
                          )}
                        >
                          Geral
                        </Text>
                      </View>
                      <View>
                        <Text variant="muted" className="font-sans-medium text-[11px]">
                          Total do mês
                        </Text>
                        <Text
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          minimumFontScale={0.7}
                          className="mt-0.5 font-heading text-base tracking-tight text-foreground tabular-nums"
                        >
                          {formatBRL(data.totalCommitted)}
                        </Text>
                      </View>
                    </Pressable>

                    {/* Cards de cada pessoa */}
                    {data.byPerson.map((p) => {
                      const cardKey = p.isUser ? "user" : p.personId || "user";
                      return (
                        <PersonSummaryCard
                          key={cardKey}
                          person={p}
                          isSelected={selectedPersonId === cardKey}
                          onPress={() => setSelectedPersonId(cardKey)}
                        />
                      );
                    })}
                  </ScrollView>
                </View>
              ) : null}

              {/* Título da Lista de Parcelas */}
              <View className="flex-row items-center justify-between pt-1">
                <Text variant="h4" className="text-base">
                  {selectedPersonId === "all"
                    ? "Compromissos do mês"
                    : `Parcelas de ${
                        data?.byPerson.find(
                          (p) =>
                            (selectedPersonId === "user" && p.isUser) ||
                            p.personId === selectedPersonId,
                        )?.name || ""
                      }`}
                </Text>
                <Badge variant="secondary" className="px-2 py-0.5">
                  <Text className="tabular-nums">{String(activeSplits.length)}</Text>
                </Badge>
              </View>
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon={ShoppingBag}
              title="Nenhuma parcela neste mês"
              description="Não há faturas ou lançamentos programados para este período."
              actionLabel="Registrar Nova Compra"
              actionSize="sm"
              onAction={() => router.push("/(modals)/purchase")}
            />
          }
          renderItem={({ item }) => {
            const dueDateFormatted = new Date(item.dueDate).toLocaleDateString("pt-BR", {
              timeZone: "UTC",
              day: "2-digit",
              month: "2-digit",
            });

            return (
              <AnimatedScaleFade duration={180}>
                <Pressable
                  onPress={() => handleRequestToggleSplit(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.purchaseDescription}, ${item.isPaid ? "Pago" : item.isOverdue ? "Vencido" : "Pendente"}. Toque para alterar o status`}
                  testID={`dashboard-split-card-${item.id}`}
                  className="gap-2.5 rounded-2xl border border-border bg-card px-4 py-3.5 active:scale-[0.99] active:opacity-90"
                >
                  <View className="flex-row items-start justify-between gap-3">
                    <View className="min-w-0 flex-1 flex-row items-center gap-3">
                      <View
                        className="h-9 w-9 shrink-0 items-center justify-center rounded-full"
                        style={{ backgroundColor: item.personColor }}
                      >
                        <Text className="font-heading text-xs text-white">
                          {(item.personName[0] || "P").toUpperCase()}
                        </Text>
                      </View>

                      <View className="min-w-0 flex-1">
                        <Text
                          numberOfLines={1}
                          className="font-sans-bold text-[15px] text-foreground"
                        >
                          {item.purchaseDescription}
                        </Text>
                        <Text variant="muted" className="mt-0.5 text-xs" numberOfLines={1}>
                          {item.personName}
                          {item.creditCardName ? ` • ${item.creditCardName}` : ""}
                        </Text>
                      </View>
                    </View>

                    <View className="shrink-0 items-end">
                      <Text className="font-heading text-[15px] tracking-tight text-foreground tabular-nums">
                        {formatBRL(item.amount)}
                      </Text>
                      <Text
                        variant="muted"
                        className="mt-0.5 font-sans-medium text-[11px] tabular-nums"
                      >
                        {item.installmentNumber}/{item.totalInstallments}
                      </Text>
                    </View>
                  </View>

                  <View className="h-[1px] bg-border/60" />

                  {/* Linha de status e ação */}
                  <View className="flex-row items-center justify-between">
                    <Text variant="muted" className="text-xs tabular-nums">
                      Vencimento {dueDateFormatted}
                    </Text>

                    <Pressable
                      onPress={() => handleRequestToggleSplit(item)}
                      accessibilityRole="button"
                      accessibilityLabel={`Alterar status de pagamento de ${item.purchaseDescription}`}
                      testID={`dashboard-split-status-${item.id}`}
                      className="active:scale-95 active:opacity-70"
                    >
                      {item.isPaid ? (
                        <Badge variant="success">
                          <Icon as={CheckCircle} size={12} />
                          <Text>Pago</Text>
                        </Badge>
                      ) : item.isOverdue ? (
                        <Badge variant="destructive">
                          <Icon as={Warning} size={12} />
                          <Text>Vencido</Text>
                        </Badge>
                      ) : (
                        <Badge variant="warning">
                          <Icon as={Clock} size={12} />
                          <Text>Pendente</Text>
                        </Badge>
                      )}
                    </Pressable>
                  </View>
                </Pressable>
              </AnimatedScaleFade>
            );
          }}
        />
      )}

      <ConfirmationDialog
        isOpen={Boolean(pendingToggleSplit)}
        onClose={handleCloseConfirmDialog}
        onConfirm={handleConfirmToggleSplit}
        isLoading={isConfirmingToggle}
        title={pendingToggleSplit?.isPaid ? "Reabrir parcela" : "Confirmar pagamento"}
        description={
          pendingToggleSplit
            ? `Deseja marcar "${pendingToggleSplit.purchaseDescription}" (${pendingToggleSplit.personName} • Parc. ${pendingToggleSplit.installmentNumber}/${pendingToggleSplit.totalInstallments} — ${formatBRL(pendingToggleSplit.amount)}) como ${pendingToggleSplit.isPaid ? "pendente" : "paga"}?`
            : undefined
        }
        confirmLabel={pendingToggleSplit?.isPaid ? "Reabrir" : "Pagar"}
        confirmVariant={pendingToggleSplit?.isPaid ? "default" : "success"}
        testID="dashboard-toggle-confirmation-dialog"
      />

      <FloatingActionButton
        label="Compra"
        accessibilityLabel="Nova Compra"
        testID="home-fab-new-purchase"
        onPress={() => router.push("/(modals)/purchase")}
      />
    </View>
  );
}
