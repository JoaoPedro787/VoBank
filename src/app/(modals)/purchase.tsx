import * as React from "react";
import { ActivityIndicator, View, useColorScheme } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { ModalSheet } from "@/shared/components/ModalSheet";
import { Button } from "@/shared/components/ui/button";
import { Text } from "@/shared/components/ui/text";
import { THEME } from "@/shared/constants/colors";
import { usePurchases } from "@/purchases/hooks/use-purchases";
import { useCreditCards } from "@/credit-cards/hooks/use-credit-cards";
import { usePeople } from "@/people/hooks/use-people";
import { PurchaseForm } from "@/purchases/components/PurchaseForm";
import { CreatePurchaseData, UpdatePurchaseData } from "@/purchases/types/purchases.types";
import { showToast } from "@/shared/utils/toast";

export default function PurchaseModalScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditMode = Boolean(id);
  const { purchases, isLoading, createPurchase, updatePurchase, deletePurchase } = usePurchases(
    undefined,
    { enabled: isEditMode },
  );
  const { cards } = useCreditCards();
  const { people } = usePeople();
  const colorScheme = useColorScheme() === "dark" ? "dark" : "light";
  const theme = THEME[colorScheme];

  const purchaseToEdit = React.useMemo(() => {
    if (!id) return null;
    return purchases.find((p) => p.id === id) || null;
  }, [id, purchases]);

  const handleSaveNew = async (data: CreatePurchaseData) => {
    try {
      await createPurchase(data);
      showToast.success("Compra registrada com sucesso!");
      router.back();
    } catch (err: unknown) {
      showToast.error("Erro ao registrar compra", err instanceof Error ? err.message : undefined);
    }
  };

  const handleSaveEdit = async (purchaseId: string, data: UpdatePurchaseData) => {
    try {
      await updatePurchase(purchaseId, data);
      showToast.success("Compra atualizada com sucesso!");
      router.back();
    } catch (err: unknown) {
      showToast.error("Erro ao atualizar compra", err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (purchaseId: string) => {
    try {
      await deletePurchase(purchaseId);
      showToast.success("Compra excluída com sucesso!");
      router.back();
    } catch (err: unknown) {
      showToast.error("Erro ao excluir compra", err instanceof Error ? err.message : undefined);
    }
  };

  if (isEditMode && !purchaseToEdit) {
    const isStillLoading = isLoading;
    return (
      <ModalSheet>
        <ModalSheet.Header
          title={isStillLoading ? "Editar Compra" : "Compra não encontrada"}
          subtitle={
            isStillLoading
              ? "Carregando dados da compra..."
              : "Não foi possível localizar esta compra para edição."
          }
        />
        <ModalSheet.Body>
          {isStillLoading ? (
            <View className="items-center justify-center py-10">
              <ActivityIndicator size="large" color={theme.primary} />
            </View>
          ) : null}
        </ModalSheet.Body>
        {!isStillLoading ? (
          <ModalSheet.Footer>
            <Button variant="secondary" className="flex-1" onPress={() => router.back()}>
              <Text>Fechar</Text>
            </Button>
          </ModalSheet.Footer>
        ) : null}
      </ModalSheet>
    );
  }

  return (
    <ModalSheet>
      <ModalSheet.Header
        title={isEditMode ? "Editar Compra" : "Nova Compra"}
        subtitle={
          isEditMode
            ? "Edite descrição, data ou ajuste o rateio com pessoas"
            : "Cadastre despesas à vista ou parcele no cartão"
        }
      />
      <PurchaseForm
        purchaseToEdit={purchaseToEdit}
        cards={cards}
        people={people}
        onSaveNew={handleSaveNew}
        onSaveEdit={handleSaveEdit}
        onDelete={handleDelete}
        onCancel={() => router.back()}
      />
    </ModalSheet>
  );
}
