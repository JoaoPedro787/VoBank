import * as React from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import {
  Plus,
  Search,
  X,
  Calendar,
  ShoppingBag,
  CreditCard as CardIcon,
  Users,
  Layers,
  RotateCcw,
} from "lucide-react-native";
import { usePurchases } from "@/purchases/hooks/use-purchases";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { PurchaseCard } from "@/purchases/components/PurchaseCard";
import { PurchaseQuickPaySheet } from "@/purchases/components/PurchaseQuickPaySheet";
import { PurchaseClient } from "@/purchases/types/purchases.types";
import { filterPurchases, PurchaseStatusFilter } from "@/purchases/utils/purchases-filter";
import { groupPurchases, PurchaseGroupBy } from "@/purchases/utils/purchases-group";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import { HeaderSettingsMenu } from "@/shared/components/HeaderSettingsMenu";
import { hapticFeedback } from "@/shared/utils/haptics";

const GROUP_OPTIONS: Array<{
  key: PurchaseGroupBy;
  label: string;
  subtitleLabel: string;
  icon: typeof Layers;
}> = [
  { key: "status", label: "Status", subtitleLabel: "Status", icon: Layers },
  { key: "date", label: "Data", subtitleLabel: "Data", icon: Calendar },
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
  const { purchases, isLoading, error, fetchPurchases, toggleSplitPaid } = usePurchases();

  useFocusEffect(
    React.useCallback(() => {
      fetchPurchases();
    }, [fetchPurchases]),
  );

  // Estados da tela focada em compras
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
          <View className="flex-1 min-w-0 pr-2">
            <View className="flex-row items-center gap-2">
              <Text className="text-2xl font-bold tracking-tight text-foreground">Compras</Text>
              <Badge variant="secondary" label={String(filteredPurchases.length)} />
            </View>
            <Text className="text-sm text-muted-foreground mt-0.5" numberOfLines={1}>
              Agrupado por {activeGroupOption.subtitleLabel}
            </Text>
          </View>

          <View className="flex-row items-center gap-2 shrink-0">
            <Button size="sm" className="flex-row items-center gap-1.5" onPress={handleOpenCreate}>
              <Plus size={16} color="#ffffff" />
              <Text className="text-sm font-semibold text-primary-foreground">Nova</Text>
            </Button>
            <HeaderSettingsMenu testID="purchases-header-settings" />
          </View>
        </View>
      </View>

      {/* Erro */}
      {error ? (
        <View className="m-4 rounded-xl bg-destructive/10 p-3 flex-row items-center justify-between">
          <Text className="text-xs text-destructive flex-1 font-medium">{error}</Text>
          <Button
            variant="ghost"
            size="sm"
            label="Tentar de novo"
            onPress={() => fetchPurchases()}
          />
        </View>
      ) : null}

      {/* Lista Principal Focada em Compras */}
      {isLoading && purchases.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#3B82F6" />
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
              tintColor="#007AFF"
            />
          }
          ListHeaderComponent={
            <View className="gap-3 mb-1">
              {/* Barra de Busca Textual */}
              <View className="flex-row items-center rounded-xl border border-border bg-card px-3 py-2.5 gap-2.5 shadow-sm">
                <Search size={16} color="#71717a" />
                <TextInput
                  className="flex-1 text-sm text-foreground p-0"
                  placeholder="Buscar compras por descrição..."
                  placeholderTextColor="#71717a"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  testID="purchases-search-input"
                />
                {searchQuery.length > 0 && (
                  <Pressable
                    onPress={() => setSearchQuery("")}
                    className="h-5 w-5 items-center justify-center rounded-full bg-muted active:opacity-60"
                    accessibilityLabel="Limpar busca"
                  >
                    <X size={12} color="#71717a" />
                  </Pressable>
                )}
              </View>

              {/* Filtro Rápido de Status */}
              <View className="flex-row items-center gap-2">
                {STATUS_FILTER_OPTIONS.map((option) => {
                  const isSelected = statusFilter === option.key;
                  return (
                    <Pressable
                      key={option.key}
                      onPress={() => {
                        void hapticFeedback.selection();
                        setStatusFilter(option.key);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      testID={`purchases-status-filter-${option.key}`}
                      className={`px-3.5 py-1.5 rounded-full border active:opacity-70 ${
                        isSelected ? "border-primary bg-primary/10" : "border-border bg-card"
                      }`}
                    >
                      <Text
                        className={`text-xs ${
                          isSelected ? "font-bold text-primary" : "font-semibold text-foreground"
                        }`}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Seletor Rápido de Agrupamento */}
              <View className="gap-1.5">
                <Text className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Agrupar por
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
                >
                  {GROUP_OPTIONS.map((option) => {
                    const isSelected = groupBy === option.key;
                    const IconComponent = option.icon;
                    return (
                      <Pressable
                        key={option.key}
                        onPress={() => {
                          void hapticFeedback.selection();
                          setGroupBy(option.key);
                        }}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        testID={`purchases-group-by-${option.key}`}
                        className={`px-3 py-1.5 rounded-full border flex-row items-center gap-1.5 active:opacity-70 ${
                          isSelected ? "border-primary bg-primary/10" : "border-border bg-card"
                        }`}
                      >
                        <IconComponent size={13} color={isSelected ? "#007AFF" : "#71717a"} />
                        <Text
                          className={`text-xs ${
                            isSelected ? "font-bold text-primary" : "font-semibold text-foreground"
                          }`}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Barra Discreta de Limpeza de Filtros */}
              {hasActiveFilters ? (
                <View className="flex-row items-center justify-between pt-0.5">
                  <Text className="text-xs text-muted-foreground">
                    Exibindo {filteredPurchases.length} de {purchases.length} compras
                  </Text>
                  <Pressable
                    onPress={handleResetFilters}
                    className="flex-row items-center gap-1 active:opacity-70"
                  >
                    <RotateCcw size={12} color="#007AFF" />
                    <Text className="text-xs font-semibold text-primary">Limpar filtros</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center px-6 py-12">
              <View className="h-16 w-16 rounded-full bg-accent/60 items-center justify-center mb-4">
                <ShoppingBag size={32} color="#71717a" />
              </View>
              <Text className="text-lg font-bold text-foreground text-center">
                {purchases.length === 0 ? "Nenhuma compra registrada" : "Nenhuma compra encontrada"}
              </Text>
              <Text className="text-sm text-muted-foreground text-center mt-1 mb-6">
                {purchases.length === 0
                  ? "Registre suas compras à vista ou no crédito para acompanhar faturas e rateios."
                  : "Tente ajustar a busca ou o filtro de status para localizar a compra."}
              </Text>

              {purchases.length === 0 ? (
                <Button label="Registrar Primeira Compra" onPress={handleOpenCreate} />
              ) : (
                <Button variant="outline" label="Limpar Filtros" onPress={handleResetFilters} />
              )}
            </View>
          }
          renderItem={({ item: group }) => (
            <View className="gap-2.5">
              {/* Cabeçalho do Grupo */}
              <View className="flex-row items-center justify-between px-1 pt-1">
                <View className="flex-row items-center gap-2 flex-1 min-w-0 pr-2">
                  {group.accentColor ? (
                    <View
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: group.accentColor }}
                    />
                  ) : null}
                  <Text
                    numberOfLines={1}
                    className="text-sm font-bold text-foreground tracking-tight"
                  >
                    {group.title}
                  </Text>
                  {group.subtitle ? (
                    <Text className="text-xs text-muted-foreground" numberOfLines={1}>
                      {group.subtitle}
                    </Text>
                  ) : null}
                  <Badge variant="installment" label={String(group.count)} />
                </View>

                <Text className="text-xs font-semibold text-muted-foreground tabular-nums shrink-0">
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
