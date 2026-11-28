import * as React from "react";
import { ActivityIndicator, Pressable, View, useColorScheme } from "react-native";
import { AlertTriangle, CheckCircle2, Clock, Pencil } from "lucide-react-native";
import { ModalSheet } from "@/shared/components/ModalSheet";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import { Separator } from "@/shared/components/ui/separator";
import { Text } from "@/shared/components/ui/text";
import { OWNER_COLOR, THEME } from "@/shared/constants/colors";
import { hapticFeedback } from "@/shared/utils/haptics";
import { showToast } from "@/shared/utils/toast";
import { InstallmentSplitClient, PurchaseClient } from "../types/purchases.types";
import { formatDateBR } from "../utils/purchase-date";
import { getPurchasePaymentSummary } from "../utils/purchase-status";

export interface PurchaseQuickPaySheetProps {
  purchase: PurchaseClient | null;
  onClose: () => void;
  onToggleSplitPaid: (splitId: string, isPaid: boolean) => Promise<InstallmentSplitClient>;
  onEditPurchase: (purchase: PurchaseClient) => void;
}

function formatBRL(value: number | string): string {
  const num = Number(value) || 0;
  return `R$ ${num.toFixed(2).replace(".", ",")}`;
}

function buildPurchaseSubtitle(purchase: PurchaseClient): string {
  const methodLabel =
    purchase.paymentMethod === "credit" && purchase.creditCard
      ? purchase.creditCard.name
      : purchase.paymentMethod === "debit"
        ? "Débito"
        : "À Vista";

  const totalStr = formatBRL(purchase.totalAmount);
  const count = purchase.totalInstallments || purchase.installments?.length || 1;
  const installmentLabel = count > 1 ? `${count}x` : "À vista";
  const dateStr = formatDateBR(purchase.purchaseDate);

  return [methodLabel, totalStr, installmentLabel, dateStr].filter(Boolean).join(" • ");
}

export function PurchaseQuickPaySheet({
  purchase,
  onClose,
  onToggleSplitPaid,
  onEditPurchase,
}: PurchaseQuickPaySheetProps) {
  const colorScheme = useColorScheme() === "dark" ? "dark" : "light";
  const theme = THEME[colorScheme];
  const [togglingSplitIds, setTogglingSplitIds] = React.useState<string[]>([]);

  const sortedInstallments = React.useMemo(() => {
    if (!purchase?.installments) return [];
    return [...purchase.installments].sort((a, b) => a.installmentNumber - b.installmentNumber);
  }, [purchase]);

  const paymentSummary = React.useMemo(() => {
    if (!purchase) return null;
    return getPurchasePaymentSummary(purchase);
  }, [purchase]);

  const handleToggleSplit = async (split: InstallmentSplitClient) => {
    if (togglingSplitIds.includes(split.id)) return;

    const nextPaid = !split.isPaid;
    setTogglingSplitIds((prev) => [...prev, split.id]);

    try {
      await onToggleSplitPaid(split.id, nextPaid);
      if (nextPaid) {
        void hapticFeedback.notificationSuccess();
        showToast.success("Parcela marcada como paga!");
      } else {
        void hapticFeedback.selection();
        showToast.success("Parcela marcada como pendente!");
      }
    } catch (err: unknown) {
      void hapticFeedback.notificationError();
      showToast.error(
        "Erro ao atualizar status da parcela",
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setTogglingSplitIds((prev) => prev.filter((id) => id !== split.id));
    }
  };

  const handleEditPress = () => {
    if (!purchase) return;
    void hapticFeedback.selection();
    onClose();
    onEditPurchase(purchase);
  };

  const renderStatusPill = (split: InstallmentSplitClient, isPastDue: boolean) => {
    const isBusy = togglingSplitIds.includes(split.id);
    if (isBusy) {
      return (
        <View className="h-7 min-w-[78px] items-center justify-center rounded-full border border-border bg-card px-2.5">
          <ActivityIndicator size="small" color={theme.primary} />
        </View>
      );
    }

    if (split.isPaid) {
      return (
        <Badge variant="success" className="gap-1 px-2.5 py-1">
          <Icon as={CheckCircle2} size={12} />
          <Text>Pago</Text>
        </Badge>
      );
    }

    if (isPastDue) {
      return (
        <Badge variant="destructive" className="gap-1 px-2.5 py-1">
          <Icon as={AlertTriangle} size={12} />
          <Text>Vencido</Text>
        </Badge>
      );
    }

    return (
      <Badge variant="warning" className="gap-1 px-2.5 py-1">
        <Icon as={Clock} size={12} />
        <Text>Pendente</Text>
      </Badge>
    );
  };

  const now = new Date();
  const totalInstallments = purchase?.totalInstallments || sortedInstallments.length || 1;

  return (
    <ModalSheet
      isPresented={Boolean(purchase)}
      onDismiss={onClose}
      testID="purchase-quick-pay-sheet"
    >
      <ModalSheet.Header
        title={purchase?.description ?? ""}
        subtitle={purchase ? buildPurchaseSubtitle(purchase) : undefined}
      >
        {paymentSummary ? (
          <View className="mt-2 flex-row items-center justify-between gap-2">
            <Badge variant={paymentSummary.variant}>
              <Text>{paymentSummary.label}</Text>
            </Badge>
            <Text variant="muted" className="text-xs tabular-nums">
              Quitado: {formatBRL(paymentSummary.paidAmount)}
            </Text>
          </View>
        ) : null}
      </ModalSheet.Header>

      <ModalSheet.Body>
        {paymentSummary?.category === "paid" ? (
          <Alert variant="success" icon={CheckCircle2}>
            <AlertDescription className="font-sans-medium text-foreground">
              Compra quitada. Toque em qualquer parcela abaixo se precisar reabrir.
            </AlertDescription>
          </Alert>
        ) : (
          <Text variant="muted" className="font-sans-medium text-xs">
            Toque na parcela ou participante para alternar entre Pendente e Pago.
          </Text>
        )}

        {sortedInstallments.length === 0 ? (
          <View className="items-center rounded-2xl border border-border bg-card p-4">
            <Text variant="muted" className="text-center font-sans-medium text-sm">
              Nenhuma parcela registrada para esta compra.
            </Text>
          </View>
        ) : (
          <View className="gap-2.5">
            {sortedInstallments.map((inst) => {
              const splits = inst.splits ?? [];
              const due = new Date(inst.dueDate);
              const isPastDue = !Number.isNaN(due.getTime()) && due.getTime() < now.getTime();
              const dueLabel = formatDateBR(inst.dueDate);

              if (splits.length === 1) {
                const split = splits[0];
                const personName = split.person?.name;

                return (
                  <Pressable
                    key={inst.id}
                    onPress={() => handleToggleSplit(split)}
                    disabled={togglingSplitIds.includes(split.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Parcela ${inst.installmentNumber} de ${totalInstallments}, ${split.isPaid ? "Pago" : isPastDue ? "Vencido" : "Pendente"}. Toque para alterar`}
                    testID={`quick-pay-split-${split.id}`}
                    className="flex-row items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 active:scale-[0.99] active:opacity-85"
                  >
                    <View className="min-w-0 flex-1">
                      <Text className="font-sans-bold text-sm text-foreground">
                        Parcela {inst.installmentNumber}/{totalInstallments}
                      </Text>
                      <Text variant="muted" className="mt-0.5 text-xs">
                        Venc. {dueLabel}
                        {personName ? ` • ${personName}` : ""}
                      </Text>
                    </View>

                    <View className="shrink-0 flex-row items-center gap-2.5">
                      <Text className="font-heading text-sm text-foreground tabular-nums">
                        {formatBRL(split.amount)}
                      </Text>
                      {renderStatusPill(split, isPastDue)}
                    </View>
                  </Pressable>
                );
              }

              return (
                <View
                  key={inst.id}
                  className="gap-2.5 rounded-2xl border border-border bg-card p-3.5"
                >
                  <View className="flex-row items-center justify-between">
                    <Text variant="muted" className="font-sans-bold text-xs">
                      Parcela {inst.installmentNumber}/{totalInstallments} • Venc. {dueLabel}
                    </Text>
                    <Text className="font-heading text-xs text-foreground tabular-nums">
                      {formatBRL(inst.amount)}
                    </Text>
                  </View>

                  <Separator />

                  <View className="gap-2">
                    {splits.map((split) => {
                      const personName = split.person?.name ?? "Você (Titular)";
                      const personColor = split.person?.color ?? OWNER_COLOR;

                      return (
                        <Pressable
                          key={split.id}
                          onPress={() => handleToggleSplit(split)}
                          disabled={togglingSplitIds.includes(split.id)}
                          accessibilityRole="button"
                          accessibilityLabel={`${personName}, parcela ${inst.installmentNumber}, ${split.isPaid ? "Pago" : isPastDue ? "Vencido" : "Pendente"}`}
                          testID={`quick-pay-split-${split.id}`}
                          className="flex-row items-center justify-between gap-2 rounded-xl border border-border bg-background/60 px-3 py-2.5 active:scale-[0.99] active:opacity-80"
                        >
                          <View className="min-w-0 flex-1 flex-row items-center gap-2">
                            <View
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: personColor }}
                            />
                            <Text
                              numberOfLines={1}
                              className="flex-1 font-sans-semibold text-sm text-foreground"
                            >
                              {personName}
                            </Text>
                          </View>

                          <View className="shrink-0 flex-row items-center gap-2">
                            <Text className="font-heading text-xs text-foreground tabular-nums">
                              {formatBRL(split.amount)}
                            </Text>
                            {renderStatusPill(split, isPastDue)}
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ModalSheet.Body>

      <ModalSheet.Footer>
        <Button
          variant="outline"
          className="flex-1"
          onPress={handleEditPress}
          testID="quick-pay-edit-button"
        >
          <Icon as={Pencil} size={15} className="text-foreground" />
          <Text>Editar compra</Text>
        </Button>
        <Button
          variant="secondary"
          className="flex-1"
          onPress={onClose}
          testID="quick-pay-close-button"
        >
          <Text>Fechar</Text>
        </Button>
      </ModalSheet.Footer>
    </ModalSheet>
  );
}
