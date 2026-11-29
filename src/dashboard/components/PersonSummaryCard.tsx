import * as React from "react";
import { Pressable, View } from "react-native";
import { CheckCircle, Clock, WarningCircle } from "phosphor-react-native";
import { Badge } from "@/shared/components/ui/badge";
import { Icon } from "@/shared/components/ui/icon";
import { Separator } from "@/shared/components/ui/separator";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";
import { PersonDashboardSummaryClient } from "../types/dashboard.types";

interface PersonSummaryCardProps {
  person: PersonDashboardSummaryClient;
  isSelected: boolean;
  onPress: () => void;
}

export function PersonSummaryCard({ person, isSelected, onPress }: PersonSummaryCardProps) {
  const remainingCount = person.pendingCount + person.overdueCount;

  return (
    <Pressable
      onPress={onPress}
      className={cn(
        "w-56 gap-2.5 rounded-2xl border p-3.5 active:scale-[0.98] active:opacity-85",
        isSelected ? "border-primary bg-accent/50" : "border-border bg-card",
      )}
    >
      {/* Header: Cor e Nome */}
      <View className="flex-row items-center justify-between gap-1.5">
        <View className="min-w-0 flex-1 flex-row items-center gap-2 pr-1">
          <View
            className="h-3 w-3 shrink-0 rounded-full"
            style={{ backgroundColor: person.color }}
          />
          <Text numberOfLines={1} className="flex-1 font-sans-bold text-sm text-foreground">
            {person.name}
          </Text>
        </View>

        {person.overdueCount > 0 ? (
          <Badge variant="destructive" className="px-1.5 py-0.5">
            <Icon as={WarningCircle} size={10} />
            <Text numberOfLines={1} className="text-[10px]">
              {person.overdueCount} atrasada(s)
            </Text>
          </Badge>
        ) : remainingCount > 0 ? (
          <Badge variant="installment" className="px-1.5 py-0.5">
            <Text numberOfLines={1} className="text-[10px]">
              {remainingCount} restante(s)
            </Text>
          </Badge>
        ) : (
          <Badge variant="success" className="px-1.5 py-0.5">
            <Text numberOfLines={1} className="text-[10px]">
              Quitado
            </Text>
          </Badge>
        )}
      </View>

      {/* Total Comprometido */}
      <View>
        <Text variant="muted" className="font-sans-medium text-xs">
          Comprometido
        </Text>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          className="mt-0.5 font-heading text-lg tracking-tight text-foreground tabular-nums"
        >
          R$ {person.totalCommitted.toFixed(2)}
        </Text>
      </View>

      <Separator />

      {/* Mini Métricas: Pago, Pendente, Vencido */}
      <View className="flex-row items-center justify-between gap-1.5">
        <View className="min-w-0 flex-1 flex-row items-center gap-1">
          <Icon as={CheckCircle} size={12} className="text-success" />
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            className="flex-1 font-sans-semibold text-[11px] text-success tabular-nums"
          >
            R$ {person.totalPaid.toFixed(2)}
          </Text>
        </View>

        {person.totalOverdue > 0 ? (
          <View className="min-w-0 flex-1 flex-row items-center justify-end gap-1">
            <Icon as={WarningCircle} size={12} className="text-destructive" />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className="flex-1 text-right font-sans-bold text-[11px] text-destructive tabular-nums"
            >
              R$ {person.totalOverdue.toFixed(2)}
            </Text>
          </View>
        ) : (
          <View className="min-w-0 flex-1 flex-row items-center justify-end gap-1">
            <Icon as={Clock} size={12} className="text-warning" />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className="flex-1 text-right font-sans-semibold text-[11px] text-warning tabular-nums"
            >
              R$ {person.totalPending.toFixed(2)}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}
