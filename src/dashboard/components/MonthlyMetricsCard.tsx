import * as React from "react";
import { View } from "react-native";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react-native";
import { AnimatedScaleFade } from "@/shared/components/AnimatedScaleFade";
import { Card } from "@/shared/components/ui/card";
import { Icon } from "@/shared/components/ui/icon";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";
import { DashboardResponseClient } from "../types/dashboard.types";

interface MonthlyMetricsCardProps {
  data: DashboardResponseClient;
}

export function MonthlyMetricsCard({ data }: MonthlyMetricsCardProps) {
  return (
    <AnimatedScaleFade>
      <Card className="gap-3.5 rounded-3xl p-4">
        {/* Cartão de Contraste Invertido (DESIGN.md §4.3) */}
        <View className="rounded-2xl bg-primary p-4">
          <Text className="font-sans-semibold text-xs uppercase tracking-wider text-primary-foreground/80">
            Total Comprometido no Mês
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            className="mt-1 font-heading-extrabold text-3xl tracking-tight text-primary-foreground tabular-nums"
          >
            R$ {data.totalCommitted.toFixed(2)}
          </Text>
        </View>

        <View className="flex-row items-center gap-2">
          {/* Já Pago */}
          <View className="flex-1 rounded-2xl border border-success/25 bg-success/10 px-2.5 py-2.5">
            <View className="mb-1 flex-row items-center gap-1.5">
              <Icon as={CheckCircle2} size={14} className="text-success" />
              <Text numberOfLines={1} className="font-sans-semibold text-xs text-success">
                Pago
              </Text>
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className="font-heading text-base text-success tabular-nums"
            >
              R$ {data.totalPaid.toFixed(2)}
            </Text>
          </View>

          {/* Pendente */}
          <View className="flex-1 rounded-2xl border border-warning/25 bg-warning/10 px-2.5 py-2.5">
            <View className="mb-1 flex-row items-center gap-1.5">
              <Icon as={Clock} size={14} className="text-warning" />
              <Text numberOfLines={1} className="font-sans-semibold text-xs text-warning">
                Pendente
              </Text>
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className="font-heading text-base text-warning tabular-nums"
            >
              R$ {data.totalPending.toFixed(2)}
            </Text>
          </View>

          {/* Em Atraso */}
          <View
            className={cn(
              "flex-1 rounded-2xl border px-2.5 py-2.5",
              data.totalOverdue > 0
                ? "border-destructive/25 bg-destructive/10"
                : "border-border bg-background/60",
            )}
          >
            <View className="mb-1 flex-row items-center gap-1.5">
              <Icon
                as={AlertTriangle}
                size={14}
                className={data.totalOverdue > 0 ? "text-destructive" : "text-muted-foreground"}
              />
              <Text
                numberOfLines={1}
                className={cn(
                  "text-xs",
                  data.totalOverdue > 0
                    ? "font-sans-semibold text-destructive"
                    : "font-sans-medium text-muted-foreground",
                )}
              >
                Vencido
              </Text>
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className={cn(
                "font-heading text-base tabular-nums",
                data.totalOverdue > 0 ? "text-destructive" : "text-foreground",
              )}
            >
              R$ {data.totalOverdue.toFixed(2)}
            </Text>
          </View>
        </View>
      </Card>
    </AnimatedScaleFade>
  );
}
