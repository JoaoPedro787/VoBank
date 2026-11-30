import * as React from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { router } from "expo-router";
import {
  WarningCircle,
  Warning,
  CheckCircle,
  Clock,
  Plus,
  ShoppingBag,
  Users,
} from "phosphor-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/auth/hooks/use-auth";
import { MonthSelector } from "@/dashboard/components/MonthSelector";
import { MonthlyMetricsCard } from "@/dashboard/components/MonthlyMetricsCard";
import { PersonSummaryCard } from "@/dashboard/components/PersonSummaryCard";
import { useDashboard } from "@/dashboard/hooks/use-dashboard";
import { DashboardSplitItemClient } from "@/dashboard/types/dashboard.types";
import { AnimatedScaleFade } from "@/shared/components/AnimatedScaleFade";
import { ConfirmationDialog } from "@/shared/components/ConfirmationDialog";
import { EmptyState } from "@/shared/components/EmptyState";
import { HeaderSettingsMenu } from "@/shared/components/HeaderSettingsMenu";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import { Separator } from "@/shared/components/ui/separator";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Text } from "@/shared/components/ui/text";
import { THEME } from "@/shared/constants/colors";
import { useTheme } from "@/shared/hooks/useTheme";
import { cn } from "@/shared/lib/utils";
import { hapticFeedback } from "@/shared/utils/haptics";
import { showToast } from "@/shared/utils/toast";

type DashboardSplitRow = DashboardSplitItemClient & {
  personName: string;
  personColor: string;
  isUser: boolean;
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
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

  return (
    <View className="flex-1 bg-background">
      {/* Header Fixo */}
      <View
        className="border-b border-border bg-card px-6 pb-4"
        style={{ paddingTop: Math.max(insets.top, 16) }}
      >
        <View className="flex-row items-center justify-between gap-2">
          <View className="min-w-0 flex-1 pr-2">
            <Text variant="muted" className="font-sans-medium text-sm" numberOfLines={1}>
              Olá, {user?.name || "Usuário"}
            </Text>
            <Text variant="h2">Dashboard</Text>
          </View>

          <View className="shrink-0 flex-row items-center gap-2">
            <Button size="sm" onPress={() => router.push("/(modals)/purchase")}>
              <Icon as={Plus} size={16} />
              <Text>Nova Compra</Text>
            </Button>

            <HeaderSettingsMenu testID="home-header-settings" />
          </View>
        </View>
      </View>

      {/* Erro */}
      {error ? (
        <Alert variant="destructive" icon={WarningCircle} className="m-4 items-center">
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
        <View className="flex-1 gap-4 p-4">
          <Skeleton className="h-14 w-full rounded-2xl" />
          <Skeleton className="h-44 w-full rounded-3xl" />
          <View className="flex-row gap-3">
            <Skeleton className="h-28 w-32 rounded-2xl" />
            <Skeleton className="h-28 w-56 rounded-2xl" />
          </View>
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </View>
      ) : (
        <FlatList
          data={activeSplits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            padding: 16,
            gap: 12,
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
            <View className="mb-3 gap-5">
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
                    <Text variant="h4" className="text-sm">
                      Resumo por Pessoa
                    </Text>
                    {selectedPersonId !== "all" ? (
                      <Pressable
                        onPress={() => setSelectedPersonId("all")}
                        className="active:opacity-60"
                      >
                        <Text className="font-sans-semibold text-xs text-primary">Ver Todos</Text>
                      </Pressable>
                    ) : null}
                  </View>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 10, paddingVertical: 4 }}
                  >
                    {/* Botão "Todos" */}
                    <Pressable
                      onPress={() => setSelectedPersonId("all")}
                      className={cn(
                        "h-auto w-32 justify-between rounded-2xl border p-3.5 active:scale-[0.98] active:opacity-80",
                        selectedPersonId === "all"
                          ? "border-primary bg-accent/50"
                          : "border-border bg-card",
                      )}
                    >
                      <View className="flex-row items-center gap-1.5">
                        <Icon
                          as={Users}
                          size={14}
                          className={
                            selectedPersonId === "all" ? "text-primary" : "text-muted-foreground"
                          }
                        />
                        <Text
                          className={cn(
                            "font-sans-bold text-xs",
                            selectedPersonId === "all" ? "text-primary" : "text-foreground",
                          )}
                        >
                          Geral
                        </Text>
                      </View>
                      <View className="mt-3">
                        <Text variant="muted" className="font-sans-medium text-[10px]">
                          Total
                        </Text>
                        <Text className="font-heading text-sm tracking-tight text-foreground tabular-nums">
                          R$ {data.totalCommitted.toFixed(2)}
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

              <Separator />

              {/* Título da Lista de Parcelas */}
              <View className="flex-row items-center justify-between">
                <Text variant="h4" className="text-sm">
                  {selectedPersonId === "all"
                    ? "Compromissos do Mês"
                    : `Parcelas de ${
                        data?.byPerson.find(
                          (p) =>
                            (selectedPersonId === "user" && p.isUser) ||
                            p.personId === selectedPersonId,
                        )?.name || ""
                      }`}
                  {` (${activeSplits.length})`}
                </Text>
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
                  className="gap-3 rounded-2xl border border-border bg-card p-4 active:scale-[0.99] active:opacity-90"
                >
                  <View className="flex-row items-start justify-between">
                    <View className="flex-1 pr-2">
                      <View className="flex-row items-center gap-2">
                        <Text
                          numberOfLines={1}
                          className="flex-1 font-sans-bold text-base text-foreground"
                        >
                          {item.purchaseDescription}
                        </Text>
                        <Badge variant="secondary">
                          <Text>
                            Parc. {item.installmentNumber}/{item.totalInstallments}
                          </Text>
                        </Badge>
                      </View>

                      <View className="mt-1 flex-row items-center gap-1.5">
                        <View
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: item.personColor }}
                        />
                        <Text variant="muted" className="text-xs">
                          {item.personName}
                          {item.creditCardName ? ` • ${item.creditCardName}` : ""}
                        </Text>
                      </View>
                    </View>

                    <Text className="font-heading text-base tracking-tight text-foreground tabular-nums">
                      R$ {item.amount.toFixed(2)}
                    </Text>
                  </View>

                  <Separator />

                  {/* Linha de status e ação */}
                  <View className="flex-row items-center justify-between">
                    <Text variant="muted" className="text-xs tabular-nums">
                      Vencimento: {dueDateFormatted}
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
            ? `Deseja marcar "${pendingToggleSplit.purchaseDescription}" (${pendingToggleSplit.personName} • Parc. ${pendingToggleSplit.installmentNumber}/${pendingToggleSplit.totalInstallments} — R$ ${pendingToggleSplit.amount.toFixed(2).replace(".", ",")}) como ${pendingToggleSplit.isPaid ? "pendente" : "paga"}?`
            : undefined
        }
        confirmLabel={pendingToggleSplit?.isPaid ? "Reabrir" : "Pagar"}
        confirmVariant={pendingToggleSplit?.isPaid ? "default" : "success"}
        testID="dashboard-toggle-confirmation-dialog"
      />
    </View>
  );
}
