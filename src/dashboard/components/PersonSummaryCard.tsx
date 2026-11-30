import * as React from "react";
import { Pressable, View } from "react-native";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";
import { formatBRL } from "@/shared/utils/currency";
import { PersonDashboardSummaryClient } from "../types/dashboard.types";

interface PersonSummaryCardProps {
  person: PersonDashboardSummaryClient;
  isSelected: boolean;
  onPress: () => void;
}

export function PersonSummaryCard({ person, isSelected, onPress }: PersonSummaryCardProps) {
  const remainingCount = person.pendingCount + person.overdueCount;
  const total = Math.max(person.totalCommitted, 0);
  const paidRatio = total > 0 ? Math.min(Math.max(person.totalPaid / total, 0), 1) : 0;

  const statusLabel =
    person.overdueCount > 0
      ? `${person.overdueCount} atrasada(s)`
      : remainingCount > 0
        ? `${remainingCount} pendente(s)`
        : "Quitado";

  const statusColorClass =
    person.overdueCount > 0
      ? "text-destructive"
      : remainingCount > 0
        ? "text-warning"
        : "text-success";

  return (
    <Pressable
      onPress={onPress}
      className={cn(
        "w-48 justify-between gap-3 rounded-2xl border p-3.5 active:scale-[0.98] active:opacity-85",
        isSelected ? "border-primary bg-accent/60" : "border-border bg-card",
      )}
    >
      {/* Avatar inicial + nome */}
      <View className="flex-row items-center gap-2.5">
        <View
          className="h-8 w-8 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: person.color }}
        >
          <Text className="font-heading text-xs text-white">
            {(person.name[0] || "P").toUpperCase()}
          </Text>
        </View>
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="font-sans-bold text-sm text-foreground">
            {person.name}
          </Text>
          <Text
            numberOfLines={1}
            className={cn("font-sans-semibold text-[11px]", statusColorClass)}
          >
            {statusLabel}
          </Text>
        </View>
      </View>

      {/* Valor comprometido + barra sutil */}
      <View className="gap-1.5">
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          className="font-heading text-lg tracking-tight text-foreground tabular-nums"
        >
          {formatBRL(person.totalCommitted)}
        </Text>

        <View className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
          <View
            className="h-full rounded-full bg-success"
            style={{ width: `${paidRatio * 100}%` }}
          />
        </View>
      </View>
    </Pressable>
  );
}
