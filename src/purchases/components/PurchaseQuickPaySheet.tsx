import * as React from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { CheckCircle2, Clock, AlertTriangle, Pencil } from "lucide-react-native";
import { ModalSheet } from "@/shared/components/ModalSheet";
import { Badge } from "@/shared/components/Badge";
import { Button } from "@/shared/components/Button";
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
        <View className="h-7 min-w-[78px] items-center justify-center rounded-full bg-muted px-2.5">
          <ActivityIndicator size="small" color="#007AFF" />
        </View>
      );
    }

    if (split.isPaid) {
      return (
        <View className="flex-row items-center gap-1 rounded-full bg-[#34C759]/12 px-2.5 py-1 border border-[#34C759]/25">
          <CheckCircle2 size={12} color="#34C759" />
          <Text className="text-xs font-bold text-[#34C759]">Pago</Text>
        </View>
      );
    }

    if (isPastDue) {
      return (
        <View className="flex-row items-center gap-1 rounded-full bg-[#FF3B30]/12 px-2.5 py-1 border border-[#FF3B30]/25">
          <AlertTriangle size={12} color="#FF3B30" />
          <Text className="text-xs font-bold text-[#FF3B30]">Vencido</Text>
        </View>
      );
    }

    return (
      <View className="flex-row items-center gap-1 rounded-full bg-[#FF9500]/12 px-2.5 py-1 border border-[#FF9500]/25">
        <Clock size={12} color="#FF9500" />
        <Text className="text-xs font-bold text-[#FF9500]">Pendente</Text>
      </View>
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
            <Badge variant={paymentSummary.variant} label={paymentSummary.label} />
            <Text className="text-xs text-muted-foreground tabular-nums">
              Quitado: {formatBRL(paymentSummary.paidAmount)}
            </Text>
          </View>
        ) : null}
      </ModalSheet.Header>

      <ModalSheet.Body>
        {paymentSummary?.category === "paid" ? (
          <View className="flex-row items-center gap-2 rounded-xl border border-[#34C759]/25 bg-[#34C759]/10 px-3 py-2.5">
            <CheckCircle2 size={16} color="#34C759" />
            <Text className="flex-1 text-xs font-medium text-foreground">
              Compra quitada. Toque em qualquer parcela abaixo se precisar reabrir.
            </Text>
          </View>
        ) : (
          <Text className="text-xs font-medium text-muted-foreground">
            Toque na parcela ou participante para alternar entre Pendente e Pago.
          </Text>
        )}

        {sortedInstallments.length === 0 ? (
          <View className="rounded-2xl border border-border bg-card p-4 items-center">
            <Text className="text-sm font-medium text-muted-foreground text-center">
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
                    className="flex-row items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-sm active:scale-[0.99] active:opacity-85"
                  >
                    <View className="flex-1 min-w-0">
                      <Text className="text-sm font-bold text-foreground">
                        Parcela {inst.installmentNumber}/{totalInstallments}
                      </Text>
                      <Text className="text-xs text-muted-foreground mt-0.5">
                        Venc. {dueLabel}
                        {personName ? ` • ${personName}` : ""}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-2.5 shrink-0">
                      <Text className="text-sm font-bold text-foreground tabular-nums">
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
                  className="rounded-2xl border border-border bg-card p-3.5 shadow-sm gap-2.5"
                >
                  <View className="flex-row items-center justify-between border-b border-border/40 pb-2">
                    <Text className="text-xs font-bold text-muted-foreground">
                      Parcela {inst.installmentNumber}/{totalInstallments} • Venc. {dueLabel}
                    </Text>
                    <Text className="text-xs font-bold text-foreground tabular-nums">
                      {formatBRL(inst.amount)}
                    </Text>
                  </View>

                  <View className="gap-2">
                    {splits.map((split) => {
                      const personName = split.person?.name ?? "Você (Titular)";
                      const personColor = split.person?.color ?? "#3B82F6";

                      return (
                        <Pressable
                          key={split.id}
                          onPress={() => handleToggleSplit(split)}
                          disabled={togglingSplitIds.includes(split.id)}
                          accessibilityRole="button"
                          accessibilityLabel={`${personName}, parcela ${inst.installmentNumber}, ${split.isPaid ? "Pago" : isPastDue ? "Vencido" : "Pendente"}`}
                          testID={`quick-pay-split-${split.id}`}
                          className="flex-row items-center justify-between gap-2 rounded-xl border border-border/60 bg-muted/30 px-3 py-2.5 active:scale-[0.99] active:opacity-80"
                        >
                          <View className="flex-row items-center gap-2 flex-1 min-w-0">
                            <View
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: personColor }}
                            />
                            <Text
                              numberOfLines={1}
                              className="text-sm font-semibold text-foreground flex-1"
                            >
                              {personName}
                            </Text>
                          </View>

                          <View className="flex-row items-center gap-2 shrink-0">
                            <Text className="text-xs font-bold text-foreground tabular-nums">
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
          label="Editar compra"
          leftIcon={<Pencil size={15} color="#71717a" />}
          className="flex-1"
          onPress={handleEditPress}
          testID="quick-pay-edit-button"
        />
        <Button
          variant="secondary"
          label="Fechar"
          className="flex-1"
          onPress={onClose}
          testID="quick-pay-close-button"
        />
      </ModalSheet.Footer>
    </ModalSheet>
  );
}
