import * as React from "react";
import { View } from "react-native";
import { AnimatedScaleFade } from "@/shared/components/AnimatedScaleFade";
import { Badge } from "@/shared/components/ui/badge";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";
import { formatBRL } from "@/shared/utils/currency";
import { DashboardResponseClient } from "../types/dashboard.types";

interface MonthlyMetricsCardProps {
  data: DashboardResponseClient;
}

export function MonthlyMetricsCard({ data }: MonthlyMetricsCardProps) {
  const total = Math.max(data.totalCommitted, 0);
  const paidRatio = total > 0 ? Math.min(Math.max(data.totalPaid / total, 0), 1) : 0;
  const overdueRatio =
    total > 0 ? Math.min(Math.max(data.totalOverdue / total, 0), 1 - paidRatio) : 0;
  const paidPercent = total > 0 ? Math.round(paidRatio * 100) : 0;

  return (
    <AnimatedScaleFade>
      <View className="gap-4 rounded-2xl border border-border bg-card p-5">
        {/* Topo: Total comprometido e percentual quitado */}
        <View className="flex-row items-start justify-between gap-3">
          <View className="min-w-0 flex-1">
            <Text variant="muted" className="font-sans-medium text-xs">
              Total do mês
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.68}
              className="mt-1 font-heading-extrabold text-[34px] leading-tight tracking-tight text-foreground tabular-nums"
            >
              {formatBRL(data.totalCommitted)}
            </Text>
          </View>

          {total > 0 ? (
            <Badge
              variant={paidPercent === 100 ? "success" : "secondary"}
              className="mt-1 px-2.5 py-1"
            >
              <Text className="tabular-nums">{paidPercent}% quitado</Text>
            </Badge>
          ) : null}
        </View>

        {/* Barra de progresso segmentada (pago / vencido / pendente) */}
        <View className="h-2 w-full flex-row overflow-hidden rounded-full bg-secondary">
          {paidRatio > 0 ? (
            <View className="h-full bg-success" style={{ width: `${paidRatio * 100}%` }} />
          ) : null}
          {overdueRatio > 0 ? (
            <View className="h-full bg-destructive" style={{ width: `${overdueRatio * 100}%` }} />
          ) : null}
        </View>

        {/* Linha única de métricas com divisores hairline (sem cards aninhados) */}
        <View className="flex-row items-center border-t border-border pt-3.5">
          {/* Pago */}
          <View className="min-w-0 flex-1 pr-2">
            <View className="flex-row items-center gap-1.5">
              <View className="h-2 w-2 rounded-full bg-success" />
              <Text numberOfLines={1} variant="muted" className="font-sans-medium text-xs">
                Pago
              </Text>
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className="mt-1 font-heading text-[15px] text-success tabular-nums"
            >
              {formatBRL(data.totalPaid)}
            </Text>
          </View>

          <View className="h-8 w-[1px] bg-border" />

          {/* Pendente */}
          <View className="min-w-0 flex-1 px-2.5">
            <View className="flex-row items-center gap-1.5">
              <View className="h-2 w-2 rounded-full bg-warning" />
              <Text numberOfLines={1} variant="muted" className="font-sans-medium text-xs">
                Pendente
              </Text>
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className="mt-1 font-heading text-[15px] text-foreground tabular-nums"
            >
              {formatBRL(data.totalPending)}
            </Text>
          </View>

          <View className="h-8 w-[1px] bg-border" />

          {/* Vencido */}
          <View className="min-w-0 flex-1 pl-2.5">
            <View className="flex-row items-center gap-1.5">
              <View
                className={cn(
                  "h-2 w-2 rounded-full",
                  data.totalOverdue > 0 ? "bg-destructive" : "bg-muted-foreground/40",
                )}
              />
              <Text numberOfLines={1} variant="muted" className="font-sans-medium text-xs">
                Vencido
              </Text>
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className={cn(
                "mt-1 font-heading text-[15px] tabular-nums",
                data.totalOverdue > 0 ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {formatBRL(data.totalOverdue)}
            </Text>
          </View>
        </View>
      </View>
    </AnimatedScaleFade>
  );
}
