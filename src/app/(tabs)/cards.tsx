import * as React from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { router } from "expo-router";
import {
  WarningCircle,
  CalendarBlank,
  CreditCard as CardIcon,
  PencilSimple,
  Plus,
  Trash,
} from "phosphor-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCreditCards } from "@/credit-cards/hooks/use-credit-cards";
import { CreditCard } from "@/credit-cards/types/credit-cards.types";
import { AnimatedScaleFade } from "@/shared/components/AnimatedScaleFade";
import { DeleteConfirmationDialog } from "@/shared/components/DeleteConfirmationDialog";
import { EmptyState } from "@/shared/components/EmptyState";
import { HeaderSettingsMenu } from "@/shared/components/HeaderSettingsMenu";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Text } from "@/shared/components/ui/text";
import { THEME } from "@/shared/constants/colors";
import { useTheme } from "@/shared/hooks/useTheme";
import { showToast } from "@/shared/utils/toast";

export default function CardsScreen() {
  const insets = useSafeAreaInsets();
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
      {/* Header */}
      <View
        className="border-b border-border bg-card px-6 pb-4"
        style={{ paddingTop: Math.max(insets.top, 16) }}
      >
        <View className="flex-row items-center justify-between gap-2">
          <View className="min-w-0 flex-1 pr-2">
            <View className="flex-row items-center gap-2">
              <Text variant="h2">Cartões</Text>
              <Badge variant="secondary">
                <Text>{String(cards.length)}</Text>
              </Badge>
            </View>
            <Text variant="muted" className="mt-0.5 text-sm" numberOfLines={1}>
              Controle de fechamento, vencimento e faturas
            </Text>
          </View>

          <View className="shrink-0 flex-row items-center gap-2">
            <Button size="sm" onPress={handleOpenCreate}>
              <Icon as={Plus} size={16} />
              <Text>Novo</Text>
            </Button>
            <HeaderSettingsMenu testID="cards-header-settings" />
          </View>
        </View>
      </View>

      {/* Error state */}
      {error ? (
        <Alert variant="destructive" icon={WarningCircle} className="m-4 items-center">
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
        <View className="flex-1 gap-4 p-4">
          <Skeleton className="h-44 w-full rounded-3xl" />
          <Skeleton className="h-44 w-full rounded-3xl" />
        </View>
      ) : (
        <FlatList
          data={cards}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            padding: 16,
            gap: 16,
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
              <View
                className="relative justify-between gap-5 overflow-hidden rounded-3xl border border-white/25 p-5"
                style={{ backgroundColor: item.color }}
              >
                {/* Destaque superior sutil por luminância */}
                <View className="absolute left-0 right-0 top-0 h-24 rounded-t-3xl bg-white/10" />

                <View className="z-10 flex-row items-start justify-between">
                  <View className="min-w-0 flex-1 pr-2">
                    <Text
                      numberOfLines={1}
                      className="font-heading text-xl tracking-wide text-white"
                    >
                      {item.name}
                    </Text>
                    <View className="mt-2.5 h-6 w-10 justify-center rounded-md border border-white/30 bg-white/20 px-1">
                      <View className="my-0.5 h-[1px] w-full bg-white/30" />
                      <View className="my-0.5 h-[1px] w-full bg-white/30" />
                    </View>
                  </View>

                  <View className="shrink-0 flex-row items-center gap-2">
                    <View className="rounded-full border border-white/20 bg-black/25 px-2.5 py-1">
                      <Text className="font-sans-bold text-xs uppercase tracking-wider text-white">
                        {item.flag}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-1 rounded-full border border-white/20 bg-black/25 p-0.5">
                      <Pressable
                        onPress={() => handleOpenEdit(item)}
                        className="h-8 w-8 items-center justify-center rounded-full active:scale-95 active:bg-white/20"
                        accessibilityLabel="Editar cartão"
                      >
                        <Icon as={PencilSimple} size={15} className="text-white" />
                      </Pressable>
                      <Pressable
                        onPress={() => handleDelete(item)}
                        className="h-8 w-8 items-center justify-center rounded-full active:scale-95 active:bg-white/20"
                        accessibilityLabel="Excluir cartão"
                      >
                        <Icon as={Trash} size={15} className="text-red-200" />
                      </Pressable>
                    </View>
                  </View>
                </View>

                <View className="z-10 flex-row items-center justify-between gap-2 border-t border-white/20 pt-3">
                  <View className="min-w-0 flex-1 flex-row items-center gap-2">
                    <Icon as={CalendarBlank} size={16} className="text-white" />
                    <View className="min-w-0 flex-1">
                      <Text
                        numberOfLines={1}
                        className="font-sans-medium text-[10px] text-white/75"
                      >
                        Fechamento / Vencimento
                      </Text>
                      <Text numberOfLines={1} className="font-sans-bold text-sm text-white">
                        Dia {item.closingDay} / Dia {item.dueDay}
                      </Text>
                    </View>
                  </View>

                  {item.limit ? (
                    <View className="max-w-[45%] shrink-0 items-end">
                      <Text
                        numberOfLines={1}
                        className="font-sans-medium text-[10px] text-white/75"
                      >
                        Limite Total
                      </Text>
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.7}
                        className="font-heading text-sm text-white tabular-nums"
                      >
                        R${" "}
                        {parseFloat(item.limit).toLocaleString("pt-BR", {
                          minimumFractionDigits: 2,
                        })}
                      </Text>
                    </View>
                  ) : null}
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
    </View>
  );
}
