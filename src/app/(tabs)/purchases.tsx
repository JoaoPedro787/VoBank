import * as React from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import {
  WarningCircle,
  CalendarBlank,
  CreditCard as CardIcon,
  Stack,
  Plus,
  ArrowCounterClockwise,
  MagnifyingGlass,
  ShoppingBag,
  Users,
  X,
} from "phosphor-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PurchaseCard } from "@/purchases/components/PurchaseCard";
import { PurchaseQuickPaySheet } from "@/purchases/components/PurchaseQuickPaySheet";
import { usePurchases } from "@/purchases/hooks/use-purchases";
import { PurchaseClient } from "@/purchases/types/purchases.types";
import { filterPurchases, PurchaseStatusFilter } from "@/purchases/utils/purchases-filter";
import { groupPurchases, PurchaseGroupBy } from "@/purchases/utils/purchases-group";
import { EmptyState } from "@/shared/components/EmptyState";
import { HeaderSettingsMenu } from "@/shared/components/HeaderSettingsMenu";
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
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const theme = THEME[isDark ? "dark" : "light"];
  const { purchases, isLoading, error, fetchPurchases, toggleSplitPaid } = usePurchases();

  useFocusEffect(
    React.useCallback(() => {
      fetchPurchases();
    }, [fetchPurchases]),
  );

  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<PurchaseStatusFilter>("all");
  const [groupBy, setGroupBy] = React.useState<PurchaseGroupBy>("status");
  const [selectedPurchaseId, setSelectedPurchaseId] = React.useState<string | null>(null);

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

  const selectedPurchase = React.useMemo(() => {
    if (!selectedPurchaseId) return null;
    return purchases.find((p) => p.id === selectedPurchaseId) ?? null;
  }, [purchases, selectedPurchaseId]);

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
    setSelectedPurchaseId(purchase.id);
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header Fixo da Tela */}
      <View
        className="border-b border-border bg-card px-6 pb-4"
        style={{ paddingTop: Math.max(insets.top, 16) }}
      >
        <View className="flex-row items-center justify-between gap-2">
          <View className="min-w-0 flex-1 pr-2">
            <View className="flex-row items-center gap-2">
              <Text variant="h2">Compras</Text>
              <Badge variant="secondary">
                <Text>{String(filteredPurchases.length)}</Text>
              </Badge>
            </View>
            <Text variant="muted" className="mt-0.5 text-sm" numberOfLines={1}>
              Agrupado por {activeGroupOption.subtitleLabel}
            </Text>
          </View>

          <View className="shrink-0 flex-row items-center gap-2">
            <Button size="sm" onPress={handleOpenCreate}>
              <Icon as={Plus} size={16} />
              <Text>Nova</Text>
            </Button>
            <HeaderSettingsMenu testID="purchases-header-settings" />
          </View>
        </View>
      </View>

      {/* Erro */}
      {error ? (
        <Alert variant="destructive" icon={WarningCircle} className="m-4 items-center">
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
        <View className="flex-1 gap-4 p-4">
          <Skeleton className="h-12 w-full rounded-xl" />
          <View className="flex-row gap-2">
            <Skeleton className="h-8 w-20 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
            <Skeleton className="h-8 w-20 rounded-full" />
          </View>
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </View>
      ) : (
        <FlatList
          data={groupedPurchases}
          keyExtractor={(item) => item.key}
          contentContainerStyle={{
            padding: 16,
            gap: 16,
            flexGrow: filteredPurchases.length === 0 ? 1 : undefined,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={() => fetchPurchases()}
              tintColor={theme.primary}
              colors={[theme.primary]}
            />
          }
          ListHeaderComponent={
            <View className="mb-1 gap-3">
              {/* Barra de Busca Textual */}
              <View className="relative flex-row items-center">
                <View className="pointer-events-none absolute left-3.5 z-10">
                  <Icon as={MagnifyingGlass} size={16} className="text-muted-foreground" />
                </View>
                <Input
                  className="h-11 bg-card pl-10 pr-10 text-sm"
                  placeholder="Buscar compras por descrição..."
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

              {/* Filtro Rápido de Status */}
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
                    className="rounded-full px-3.5"
                  >
                    <Text>{option.label}</Text>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>

              {/* Seletor Rápido de Agrupamento */}
              <View className="gap-1.5">
                <Text
                  variant="muted"
                  className="font-sans-bold text-[11px] uppercase tracking-wider"
                >
                  Agrupar por
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingVertical: 2 }}
                >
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
              </View>

              {/* Barra Discreta de Limpeza de Filtros */}
              {hasActiveFilters ? (
                <View className="flex-row items-center justify-between pt-0.5">
                  <Text variant="muted" className="text-xs">
                    Exibindo {filteredPurchases.length} de {purchases.length} compras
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
              <View className="flex-row items-center justify-between px-1 pt-1">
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
                  <Badge variant="installment">
                    <Text>{String(group.count)}</Text>
                  </Badge>
                </View>

                <Text variant="muted" className="shrink-0 font-sans-semibold text-xs tabular-nums">
                  R$ {group.totalAmount.toFixed(2).replace(".", ",")}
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

      <PurchaseQuickPaySheet
        purchase={selectedPurchase}
        onClose={() => setSelectedPurchaseId(null)}
        onToggleSplitPaid={toggleSplitPaid}
        onEditPurchase={handleOpenEdit}
      />
    </View>
  );
}
