import * as React from "react";
import { ActivityIndicator, View, useColorScheme } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { PurchaseQuickPaySheet } from "@/purchases/components/PurchaseQuickPaySheet";
import { usePurchases } from "@/purchases/hooks/use-purchases";
import { PurchaseClient } from "@/purchases/types/purchases.types";
import { ModalSheet } from "@/shared/components/ModalSheet";
import { Button } from "@/shared/components/ui/button";
import { Text } from "@/shared/components/ui/text";
import { THEME } from "@/shared/constants/colors";

export default function PurchaseInstallmentsModalScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { purchases, isLoading, toggleSplitPaid } = usePurchases();
  const colorScheme = useColorScheme() === "dark" ? "dark" : "light";
  const theme = THEME[colorScheme];

  const purchase = React.useMemo(() => {
    if (!id) return null;
    return purchases.find((p) => p.id === id) ?? null;
  }, [id, purchases]);

  const handleClose = () => {
    router.back();
  };

  const handleEditPurchase = (selected: PurchaseClient) => {
    router.replace({
      pathname: "/(modals)/purchase",
      params: { id: selected.id },
    });
  };

  if (!purchase && (isLoading || purchases.length === 0)) {
    return (
      <ModalSheet testID="purchase-quick-pay-loading">
        <ModalSheet.Header title="Parcelas" subtitle="Carregando detalhes da compra..." />
        <ModalSheet.Body>
          <View className="items-center justify-center py-10">
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        </ModalSheet.Body>
      </ModalSheet>
    );
  }

  if (!purchase) {
    return (
      <ModalSheet testID="purchase-quick-pay-not-found">
        <ModalSheet.Header
          title="Compra não encontrada"
          subtitle="Não foi possível localizar as parcelas desta compra."
        />
        <ModalSheet.Body />
        <ModalSheet.Footer>
          <Button variant="secondary" className="flex-1" onPress={handleClose}>
            <Text>Fechar</Text>
          </Button>
        </ModalSheet.Footer>
      </ModalSheet>
    );
  }

  return (
    <PurchaseQuickPaySheet
      purchase={purchase}
      onClose={handleClose}
      onToggleSplitPaid={toggleSplitPaid}
      onEditPurchase={handleEditPurchase}
    />
  );
}
