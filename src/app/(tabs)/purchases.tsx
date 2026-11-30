import * as React from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { router } from "expo-router";
import {
  ArrowCounterClockwise,
  CalendarBlank,
  CreditCard as CardIcon,
  MagnifyingGlass,
  ShoppingBag,
  Stack,
  Users,
  WarningCircle,
  X,
} from "phosphor-react-native";
import { PurchaseCard } from "@/purchases/components/PurchaseCard";
import { usePurchases } from "@/purchases/hooks/use-purchases";
import { PurchaseClient } from "@/purchases/types/purchases.types";
import { filterPurchases, PurchaseStatusFilter } from "@/purchases/utils/purchases-filter";
import { groupPurchases, PurchaseGroupBy } from "@/purchases/utils/purchases-group";
import { EmptyState } from "@/shared/components/EmptyState";
import { FloatingActionButton } from "@/shared/components/FloatingActionButton";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import { Input } from "@/shared/components/ui/input";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Text } from "@/shared/components/ui/text";
import { ToggleGroup, ToggleGroupIcon, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { THEME } from "@/shared/constants/colors";
import { useTheme } from "@/shared/hooks/useTheme";
import { formatBRL } from "@/shared/utils/currency";
import { hapticFeedback } from "@/shared/utils/haptics";

const GROUP_OPTIONS: Array<{
  key: PurchaseGroupBy;
  label: string;
  subtitleLabel: string;
  icon: typeof Stack;
}> = [
  { key: "status", label: "Status", subtitleLabel: "Status", icon: Stack },
  { key: "date", label: "Data", subtitleLabel: "Data", icon: CalendarBlank },
  { key: "card", label: "Cartão", subtitleLabel: "Cartão", icon: CardIcon },
  { key: "person", label: "Pessoa", subtitleLabel: "Pessoa", icon: Users },
];

const STATUS_FILTER_OPTIONS: Array<{
  key: PurchaseStatusFilter;
  label: string;
}> = [
  { key: "all", label: "Todas" },
  { key: "open", label: "Em aberto" },
  { key: "paid", label: "Pagas" },
];

export default function PurchasesScreen() {
  const { isDark } = useTheme();
  const theme = THEME[isDark ? "dark" : "light"];
  const { purchases, isLoading, error, fetchPurchases } = usePurchases();

  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<PurchaseStatusFilter>("all");
  const [groupBy, setGroupBy] = React.useState<PurchaseGroupBy>("status");
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleRefresh = React.useCallback(async () => {
    setIsRefreshing(true);
    try {
      await fetchPurchases();
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchPurchases]);

  const handleResetFilters = () => {
    void hapticFeedback.selection();
    setSearchQuery("");
    setStatusFilter("all");
  };

  const hasActiveFilters = searchQuery.trim().length > 0 || statusFilter !== "all";

  const filteredPurchases = React.useMemo(() => {
    return filterPurchases(purchases, {
      searchQuery,
      isAllPeriods: true,
      statusFilter,
    });
  }, [purchases, searchQuery, statusFilter]);

  const groupedPurchases = React.useMemo(() => {
    return groupPurchases(filteredPurchases, groupBy);
  }, [filteredPurchases, groupBy]);

  const activeGroupOption = GROUP_OPTIONS.find((opt) => opt.key === groupBy) ?? GROUP_OPTIONS[0];

  const handleOpenCreate = () => {
    router.push("/(modals)/purchase");
  };

  const handleOpenEdit = (purchase: PurchaseClient) => {
    router.push({
      pathname: "/(modals)/purchase",
      params: { id: purchase.id },
    });
  };

  const handleSelectPurchase = (purchase: PurchaseClient) => {
    void hapticFeedback.selection();
    router.push({
      pathname: "/(modals)/purchase-installments",
      params: { id: purchase.id },
    });
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header Leve */}
      <ScreenHeader
        title="Compras"
        count={filteredPurchases.length}
        subtitle={`Agrupado por ${activeGroupOption.subtitleLabel}`}
        settingsTestID="purchases-header-settings"
      />

      {/* Erro */}
      {error ? (
        <Alert variant="destructive" icon={WarningCircle} className="mx-5 my-2 items-center">
          <View className="flex-row items-center justify-between gap-2">
            <AlertDescription className="flex-1 font-sans-medium">{error}</AlertDescription>
            <Button variant="ghost" size="sm" onPress={() => fetchPurchases()}>
              <Text className="text-xs text-destructive">Tentar de novo</Text>
            </Button>
          </View>
        </Alert>
      ) : null}

      {/* Lista Principal Focada em Compras */}
      {isLoading && purchases.length === 0 ? (
        <View className="flex-1 gap-3.5 px-5 pt-2">
          <Skeleton className="h-11 w-full rounded-full" />
          <View className="flex-row gap-2">
            <Skeleton className="h-8 w-20 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
            <Skeleton className="h-8 w-20 rounded-full" />
          </View>
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </View>
      ) : (
        <FlatList
          data={groupedPurchases}
          keyExtractor={(item) => item.key}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 4,
            paddingBottom: 96,
            gap: 18,
            flexGrow: filteredPurchases.length === 0 ? 1 : undefined,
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
            <View className="gap-2.5">
              {/* Barra de Busca */}
              <View className="relative flex-row items-center">
                <View className="pointer-events-none absolute left-3.5 z-10">
                  <Icon as={MagnifyingGlass} size={16} className="text-muted-foreground" />
                </View>
                <Input
                  className="h-11 rounded-full bg-card pl-10 pr-10 text-sm"
                  placeholder="Buscar compras..."
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  testID="purchases-search-input"
                />
                {searchQuery.length > 0 ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    onPress={() => setSearchQuery("")}
                    className="absolute right-2 h-7 w-7 rounded-full"
                    accessibilityLabel="Limpar busca"
                  >
                    <Icon as={X} size={14} className="text-muted-foreground" />
                  </Button>
                ) : null}
              </View>

              {/* Filtros compactos de Status + Agrupamento */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ alignItems: "center", gap: 8, paddingVertical: 2 }}
              >
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={statusFilter}
                  onValueChange={(val) => {
                    if (val) setStatusFilter(val as PurchaseStatusFilter);
                  }}
                >
                  {STATUS_FILTER_OPTIONS.map((option) => (
                    <ToggleGroupItem
                      key={option.key}
                      value={option.key}
                      size="sm"
                      testID={`purchases-status-filter-${option.key}`}
                      className="rounded-full px-3"
                    >
                      <Text>{option.label}</Text>
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>

                <View className="h-5 w-[1px] bg-border" />

                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={groupBy}
                  onValueChange={(val) => {
                    if (val) setGroupBy(val as PurchaseGroupBy);
                  }}
                >
                  {GROUP_OPTIONS.map((option) => (
                    <ToggleGroupItem
                      key={option.key}
                      value={option.key}
                      size="sm"
                      testID={`purchases-group-by-${option.key}`}
                      className="rounded-full px-3"
                    >
                      <ToggleGroupIcon as={option.icon} size={13} />
                      <Text>{option.label}</Text>
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </ScrollView>

              {/* Barra Discreta de Limpeza de Filtros */}
              {hasActiveFilters ? (
                <View className="flex-row items-center justify-between pt-0.5">
                  <Text variant="muted" className="text-xs">
                    {filteredPurchases.length} de {purchases.length} compras
                  </Text>
                  <Pressable
                    onPress={handleResetFilters}
                    className="flex-row items-center gap-1 active:opacity-70"
                  >
                    <Icon as={ArrowCounterClockwise} size={12} className="text-primary" />
                    <Text className="font-sans-semibold text-xs text-primary">Limpar filtros</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon={ShoppingBag}
              title={
                purchases.length === 0 ? "Nenhuma compra registrada" : "Nenhuma compra encontrada"
              }
              description={
                purchases.length === 0
                  ? "Registre suas compras à vista ou no crédito para acompanhar faturas e rateios."
                  : "Tente ajustar a busca ou o filtro de status para localizar a compra."
              }
              actionLabel={purchases.length === 0 ? "Registrar Primeira Compra" : "Limpar Filtros"}
              actionVariant={purchases.length === 0 ? "default" : "outline"}
              onAction={purchases.length === 0 ? handleOpenCreate : handleResetFilters}
            />
          }
          renderItem={({ item: group }) => (
            <View className="gap-2.5">
              {/* Cabeçalho do Grupo */}
              <View className="flex-row items-center justify-between px-0.5">
                <View className="min-w-0 flex-1 flex-row items-center gap-2 pr-2">
                  {group.accentColor ? (
                    <View
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: group.accentColor }}
                    />
                  ) : null}
                  <Text numberOfLines={1} variant="h4" className="text-sm tracking-tight">
                    {group.title}
                  </Text>
                  {group.subtitle ? (
                    <Text variant="muted" className="text-xs" numberOfLines={1}>
                      {group.subtitle}
                    </Text>
                  ) : null}
                  <Badge variant="installment" className="px-2 py-0">
                    <Text className="tabular-nums">{String(group.count)}</Text>
                  </Badge>
                </View>

                <Text variant="muted" className="shrink-0 font-sans-semibold text-xs tabular-nums">
                  {formatBRL(group.totalAmount)}
                </Text>
              </View>

              {/* Compras do Grupo */}
              <View className="gap-2.5">
                {group.purchases.map((purchase) => (
                  <PurchaseCard
                    key={`${group.key}-${purchase.id}`}
                    purchase={purchase}
                    onPress={handleSelectPurchase}
                    onPressEdit={handleOpenEdit}
                  />
                ))}
              </View>
            </View>
          )}
        />
      )}

      <FloatingActionButton
        label="Compra"
        accessibilityLabel="Nova Compra"
        testID="purchases-fab-new"
        onPress={handleOpenCreate}
      />
    </View>
  );
}
