import * as React from "react";
import { Pressable, View } from "react-native";
import { CheckCircle, Clock, Money, PencilSimple, Wallet, Warning } from "phosphor-react-native";
import { AnimatedScaleFade } from "@/shared/components/AnimatedScaleFade";
import { Badge } from "@/shared/components/ui/badge";
import { Icon } from "@/shared/components/ui/icon";
import { Text } from "@/shared/components/ui/text";
import { OWNER_COLOR } from "@/shared/constants/colors";
import { formatBRL } from "@/shared/utils/currency";
import { PurchaseClient } from "../types/purchases.types";
import { formatDateBR } from "../utils/purchase-date";
import { getPurchasePaymentSummary } from "../utils/purchase-status";

export interface PurchaseCardProps {
  purchase: PurchaseClient;
  onPress?: (purchase: PurchaseClient) => void;
  onPressEdit?: (purchase: PurchaseClient) => void;
  onPressDelete?: (purchase: PurchaseClient) => void;
}

export function PurchaseCard({ purchase, onPress, onPressEdit }: PurchaseCardProps) {
  const numericTotal = Number(purchase.totalAmount) || 0;
  const installmentsCount = purchase.totalInstallments || purchase.installments?.length || 1;
  const installmentValue = installmentsCount > 0 ? numericTotal / installmentsCount : numericTotal;

  // Extrair participantes únicos dos rateios
  const participants = React.useMemo(() => {
    const list: Array<{ id: string; name: string; color: string; isOwner?: boolean }> = [];
    const seenIds = new Set<string>();

    let hasOwner = false;

    if (purchase.installments) {
      for (const inst of purchase.installments) {
        if (!inst.splits) continue;
        for (const split of inst.splits) {
          if (!split.personId) {
            hasOwner = true;
          } else if (split.person && !seenIds.has(split.person.id)) {
            seenIds.add(split.person.id);
            list.push({
              id: split.person.id,
              name: split.person.name,
              color: split.person.color,
            });
          }
        }
      }
    }

    if (hasOwner && list.length > 0) {
      list.unshift({
        id: "owner",
        name: "Você",
        color: OWNER_COLOR,
        isOwner: true,
      });
    }

    return list;
  }, [purchase]);

  // Status consolidado de liquidação das parcelas
  const paymentStatus = React.useMemo(() => {
    const summary = getPurchasePaymentSummary(purchase);
    const icon =
      summary.category === "paid" ? CheckCircle : summary.category === "overdue" ? Warning : Clock;

    return {
      label: summary.label,
      variant: summary.variant,
      icon,
    };
  }, [purchase]);

  const StatusIcon = paymentStatus.icon;
  const handleCardPress = () => {
    if (onPress) {
      onPress(purchase);
      return;
    }
    onPressEdit?.(purchase);
  };

  return (
    <AnimatedScaleFade duration={180}>
      <Pressable
        onPress={handleCardPress}
        className="gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 active:scale-[0.99] active:opacity-90"
      >
        {/* Linha Superior: Descrição + Valor + Edição */}
        <View className="flex-row items-start justify-between gap-3">
          <View className="min-w-0 flex-1">
            <Text
              numberOfLines={2}
              className="font-sans-bold text-[15px] leading-snug text-foreground"
            >
              {purchase.description}
            </Text>

            <Text
              numberOfLines={1}
              variant="muted"
              className="mt-1 font-sans-medium text-xs tabular-nums"
            >
              {formatDateBR(purchase.purchaseDate)}
              {" • "}
              {installmentsCount > 1
                ? `${installmentsCount}x de ${formatBRL(installmentValue)}`
                : "À vista"}
            </Text>
          </View>

          <View className="shrink-0 flex-row items-center gap-2">
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              className="font-heading text-base tracking-tight text-foreground tabular-nums"
            >
              {formatBRL(numericTotal)}
            </Text>

            <Pressable
              onPress={(event) => {
                event?.stopPropagation?.();
                onPressEdit?.(purchase);
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Editar compra"
              className="h-8 w-8 items-center justify-center rounded-full bg-secondary active:scale-95 active:opacity-80"
            >
              <Icon as={PencilSimple} size={14} className="text-muted-foreground" />
            </Pressable>
          </View>
        </View>

        {/* Linha Inferior: Cartão/Método + Participantes à esquerda, Status à direita */}
        <View className="flex-row items-center justify-between gap-2">
          <View className="min-w-0 flex-1 flex-row flex-wrap items-center gap-1.5">
            {purchase.paymentMethod === "credit" && purchase.creditCard ? (
              <View className="flex-row items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1">
                <View
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: purchase.creditCard.color }}
                />
                <Text
                  numberOfLines={1}
                  className="max-w-[110px] font-sans-semibold text-[11px] text-foreground"
                >
                  {purchase.creditCard.name}
                </Text>
              </View>
            ) : purchase.paymentMethod === "debit" ? (
              <View className="flex-row items-center gap-1 rounded-full bg-secondary px-2.5 py-1">
                <Icon as={Wallet} size={11} className="text-success" />
                <Text className="font-sans-semibold text-[11px] text-foreground">Débito</Text>
              </View>
            ) : (
              <View className="flex-row items-center gap-1 rounded-full bg-secondary px-2.5 py-1">
                <Icon as={Money} size={11} className="text-warning" />
                <Text className="font-sans-semibold text-[11px] text-foreground">À Vista</Text>
              </View>
            )}

            {participants.length > 0 ? (
              <View className="flex-row items-center">
                {participants.slice(0, 3).map((p, idx) => (
                  <View
                    key={p.id}
                    style={{
                      backgroundColor: p.color,
                      marginLeft: idx === 0 ? 0 : -6,
                    }}
                    className="h-6 w-6 items-center justify-center rounded-full border-2 border-card"
                  >
                    <Text className="font-heading text-[10px] text-white">
                      {(p.name[0] || "P").toUpperCase()}
                    </Text>
                  </View>
                ))}
                {participants.length > 3 ? (
                  <Text variant="muted" className="ml-1 font-sans-semibold text-[11px]">
                    +{participants.length - 3}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>

          <Badge variant={paymentStatus.variant} className="shrink-0 gap-1 px-2.5 py-0.5">
            <Icon as={StatusIcon} size={11} />
            <Text numberOfLines={1} className="font-sans-bold text-[11px]">
              {paymentStatus.label}
            </Text>
          </Badge>
        </View>
      </Pressable>
    </AnimatedScaleFade>
  );
}
