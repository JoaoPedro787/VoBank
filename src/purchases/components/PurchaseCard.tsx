import * as React from "react";
import { Pressable, View } from "react-native";
import {
  AlertTriangle,
  Banknote,
  Calendar,
  CheckCircle2,
  Clock,
  Pencil,
  Users,
  Wallet,
} from "lucide-react-native";
import { AnimatedScaleFade } from "@/shared/components/AnimatedScaleFade";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import { Separator } from "@/shared/components/ui/separator";
import { Text } from "@/shared/components/ui/text";
import { OWNER_COLOR } from "@/shared/constants/colors";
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
      summary.category === "paid"
        ? CheckCircle2
        : summary.category === "overdue"
          ? AlertTriangle
          : Clock;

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
        className="gap-3 rounded-2xl border border-border bg-card p-4 active:opacity-90"
      >
        {/* Linha Superior: Descrição, Valor e Gatilho de Edição */}
        <View className="flex-row items-start justify-between gap-3">
          <View className="min-w-0 flex-1 pr-1">
            <Text
              numberOfLines={2}
              className="font-sans-bold text-base leading-snug text-foreground"
            >
              {purchase.description}
            </Text>

            {/* Data e Parcelas */}
            <View className="mt-1 flex-row flex-wrap items-center gap-2">
              <View className="flex-row items-center gap-1">
                <Icon as={Calendar} size={12} className="text-muted-foreground" />
                <Text variant="muted" className="text-xs">
                  {formatDateBR(purchase.purchaseDate)}
                </Text>
              </View>

              <Text variant="muted" className="text-xs opacity-60">
                •
              </Text>

              <Text
                numberOfLines={1}
                variant="muted"
                className="font-sans-semibold text-xs tabular-nums"
              >
                {installmentsCount > 1
                  ? `${installmentsCount}x de R$ ${installmentValue.toFixed(2).replace(".", ",")}`
                  : "À vista"}
              </Text>
            </View>
          </View>

          {/* Valor Total e Botão Editar */}
          <View className="max-w-[45%] shrink-0 items-end gap-1.5">
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className="font-heading text-base tracking-tight text-foreground tabular-nums"
            >
              R$ {numericTotal.toFixed(2).replace(".", ",")}
            </Text>

            <Button
              variant="ghost"
              size="icon"
              onPress={(event) => {
                event?.stopPropagation?.();
                onPressEdit?.(purchase);
              }}
              hitSlop={8}
              className="h-7 w-7 rounded-full bg-background/70"
              accessibilityLabel="Editar compra"
            >
              <Icon as={Pencil} size={13} className="text-muted-foreground" />
            </Button>
          </View>
        </View>

        {/* Linha Intermediária: Badges do Cartão/Forma de Pagamento e Participantes */}
        <View className="flex-row flex-wrap items-center gap-1.5 pt-0.5">
          {/* Badge de Pagamento / Cartão */}
          {purchase.paymentMethod === "credit" && purchase.creditCard ? (
            <Badge variant="outline" className="gap-1.5 bg-background/60 px-2.5 py-1">
              <View
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: purchase.creditCard.color }}
              />
              <Text
                numberOfLines={1}
                className="max-w-[120px] font-sans-semibold text-xs text-foreground"
              >
                {purchase.creditCard.name}
              </Text>
              <Text className="font-sans-bold text-[10px] uppercase text-muted-foreground">
                {purchase.creditCard.flag}
              </Text>
            </Badge>
          ) : purchase.paymentMethod === "debit" ? (
            <Badge variant="success" className="gap-1.5 px-2.5 py-1">
              <Icon as={Wallet} size={12} />
              <Text>Débito</Text>
            </Badge>
          ) : (
            <Badge variant="warning" className="gap-1.5 px-2.5 py-1">
              <Icon as={Banknote} size={12} />
              <Text>À Vista</Text>
            </Badge>
          )}

          {/* Badges de Participantes (Divisão / Rachado) */}
          {participants.length > 0 ? (
            <View className="flex-row flex-wrap items-center gap-1">
              <Icon as={Users} size={12} className="text-muted-foreground" />
              {participants.slice(0, 3).map((p) => (
                <View
                  key={p.id}
                  className="max-w-[110px] flex-row items-center gap-1 rounded-full border border-border bg-background/60 px-2 py-0.5"
                >
                  <View
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                  <Text numberOfLines={1} className="font-sans-medium text-[11px] text-foreground">
                    {p.name}
                  </Text>
                </View>
              ))}
              {participants.length > 3 ? (
                <Badge variant="installment" className="px-1.5 py-0.5">
                  <Text className="text-[10px]">+{participants.length - 3}</Text>
                </Badge>
              ) : null}
            </View>
          ) : null}
        </View>

        <Separator />

        {/* Rodapé do Card: Status da Parcela */}
        <View className="flex-row items-center justify-between gap-2">
          <View className="shrink-0 flex-row items-center gap-1.5">
            <Badge variant={paymentStatus.variant} className="gap-1 px-2.5 py-0.5">
              <Icon as={StatusIcon} size={11} />
              <Text numberOfLines={1} className="font-sans-bold text-[11px]">
                {paymentStatus.label}
              </Text>
            </Badge>
          </View>

          <Text numberOfLines={1} variant="muted" className="shrink text-right text-[11px]">
            Toque para quitar ou ver parcelas
          </Text>
        </View>
      </Pressable>
    </AnimatedScaleFade>
  );
}
