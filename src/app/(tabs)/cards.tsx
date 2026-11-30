import * as React from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { router } from "expo-router";
import { CreditCard as CardIcon, PencilSimple, Trash, WarningCircle } from "phosphor-react-native";
import { CreditCardVisual } from "@/credit-cards/components/CreditCardVisual";
import { useCreditCards } from "@/credit-cards/hooks/use-credit-cards";
import { CreditCard } from "@/credit-cards/types/credit-cards.types";
import { AnimatedScaleFade } from "@/shared/components/AnimatedScaleFade";
import { DeleteConfirmationDialog } from "@/shared/components/DeleteConfirmationDialog";
import { EmptyState } from "@/shared/components/EmptyState";
import { FloatingActionButton } from "@/shared/components/FloatingActionButton";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Text } from "@/shared/components/ui/text";
import { THEME } from "@/shared/constants/colors";
import { useTheme } from "@/shared/hooks/useTheme";
import { showToast } from "@/shared/utils/toast";

export default function CardsScreen() {
  const { isDark } = useTheme();
  const theme = THEME[isDark ? "dark" : "light"];
  const { cards, isLoading, error, fetchCards, deleteCard } = useCreditCards();
  const [cardToDelete, setCardToDelete] = React.useState<CreditCard | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleRefresh = React.useCallback(async () => {
    setIsRefreshing(true);
    try {
      await fetchCards();
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchCards]);

  const handleOpenCreate = () => {
    router.push("/(modals)/card");
  };

  const handleOpenEdit = (card: CreditCard) => {
    router.push({
      pathname: "/(modals)/card",
      params: { id: card.id },
    });
  };

  const handleDelete = (card: CreditCard) => {
    setCardToDelete(card);
  };

  const handleConfirmDelete = async () => {
    if (!cardToDelete) return;
    try {
      setIsDeleting(true);
      await deleteCard(cardToDelete.id);
      showToast.success("Cartão excluído com sucesso!");
      setCardToDelete(null);
    } catch (err: unknown) {
      showToast.error("Erro ao excluir cartão", err instanceof Error ? err.message : undefined);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header Leve */}
      <ScreenHeader
        title="Cartões"
        count={cards.length}
        subtitle="Fechamento, vencimento e limites"
        settingsTestID="cards-header-settings"
      />

      {/* Error state */}
      {error ? (
        <Alert variant="destructive" icon={WarningCircle} className="mx-5 my-2 items-center">
          <View className="flex-row items-center justify-between gap-2">
            <AlertDescription className="flex-1 font-sans-medium">{error}</AlertDescription>
            <Button variant="ghost" size="sm" onPress={fetchCards}>
              <Text className="text-xs text-destructive">Tentar de novo</Text>
            </Button>
          </View>
        </Alert>
      ) : null}

      {/* List */}
      {isLoading && cards.length === 0 ? (
        <View className="flex-1 gap-4 px-5 pt-2">
          <Skeleton className="h-52 w-full rounded-3xl" />
          <Skeleton className="h-52 w-full rounded-3xl" />
        </View>
      ) : (
        <FlatList
          data={cards}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 4,
            paddingBottom: 96,
            gap: 18,
            flexGrow: cards.length === 0 ? 1 : undefined,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.primary}
              colors={[theme.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon={CardIcon}
              title="Nenhum cartão cadastrado"
              description="Cadastre seus cartões de crédito com dia de fechamento e vencimento para que o app organize as parcelas na fatura certa."
              actionLabel="Adicionar Primeiro Cartão"
              onAction={handleOpenCreate}
            />
          }
          renderItem={({ item }) => (
            <AnimatedScaleFade duration={180}>
              <View className="overflow-hidden rounded-[24px] border border-border bg-card p-1.5">
                <CreditCardVisual
                  name={item.name}
                  flag={item.flag}
                  color={item.color}
                  closingDay={item.closingDay}
                  dueDay={item.dueDay}
                  limit={item.limit}
                />

                {/* Ações discretas fora da face do cartão */}
                <View className="flex-row items-center justify-end gap-1 px-2 pb-1 pt-2">
                  <Pressable
                    onPress={() => handleOpenEdit(item)}
                    accessibilityRole="button"
                    accessibilityLabel="Editar cartão"
                    className="h-10 flex-row items-center gap-1.5 rounded-xl px-3.5 active:bg-secondary"
                  >
                    <Icon as={PencilSimple} size={15} className="text-foreground" />
                    <Text className="font-sans-semibold text-xs text-foreground">Editar</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => handleDelete(item)}
                    accessibilityRole="button"
                    accessibilityLabel="Excluir cartão"
                    className="h-10 flex-row items-center gap-1.5 rounded-xl px-3.5 active:bg-destructive/10"
                  >
                    <Icon as={Trash} size={15} className="text-destructive" />
                    <Text className="font-sans-semibold text-xs text-destructive">Excluir</Text>
                  </Pressable>
                </View>
              </View>
            </AnimatedScaleFade>
          )}
        />
      )}

      <DeleteConfirmationDialog
        isOpen={!!cardToDelete}
        onClose={() => setCardToDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        title="Excluir Cartão"
        itemName={cardToDelete?.name}
        description={`Tem certeza que deseja remover o cartão ${cardToDelete?.name ?? ""}? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir"
      />

      <FloatingActionButton
        label="Cartão"
        accessibilityLabel="Novo Cartão"
        testID="cards-fab-new"
        onPress={handleOpenCreate}
      />
    </View>
  );
}
