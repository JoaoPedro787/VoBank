import * as React from "react";
import { View } from "react-native";
import { WifiHigh } from "phosphor-react-native";
import { Icon } from "@/shared/components/ui/icon";
import { Text } from "@/shared/components/ui/text";
import { formatBRL } from "@/shared/utils/currency";

export interface CreditCardVisualProps {
  name: string;
  flag: string;
  color: string;
  closingDay: number | string;
  dueDay: number | string;
  limit?: string | number | null;
  compact?: boolean;
}

/**
 * Representação visual refinada do cartão de crédito, sem controles poluindo a face do cartão.
 * Compartilhada entre a tela de Cartões e o preview em tempo real do formulário.
 */
export function CreditCardVisual({
  name,
  flag,
  color,
  closingDay,
  dueDay,
  limit,
  compact = false,
}: CreditCardVisualProps) {
  const numericLimit =
    limit !== undefined && limit !== null && String(limit).trim() !== ""
      ? parseFloat(String(limit).replace(",", "."))
      : null;

  return (
    <View
      className={
        compact
          ? "relative min-h-[168px] w-full justify-between overflow-hidden rounded-[22px] p-5"
          : "relative min-h-[188px] w-full justify-between overflow-hidden rounded-[22px] p-5"
      }
      style={{ backgroundColor: color }}
    >
      {/* Geometria sutil de iluminação no cartão */}
      <View
        pointerEvents="none"
        className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10"
      />
      <View
        pointerEvents="none"
        className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-black/15"
      />

      {/* Topo: Nome do cartão + Bandeira */}
      <View className="z-10 flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="font-heading text-xl tracking-tight text-white">
            {name.trim() || "Nome do Cartão"}
          </Text>
          <View className="mt-3 flex-row items-center gap-2.5">
            {/* Chip refinado */}
            <View className="h-6 w-9 justify-center rounded-md border border-white/35 bg-white/20 px-1.5">
              <View className="h-[1px] w-full bg-white/35" />
              <View className="mt-1.5 h-[1px] w-full bg-white/35" />
            </View>
            <View style={{ transform: [{ rotate: "90deg" }] }}>
              <Icon as={WifiHigh} size={16} className="text-white/75" />
            </View>
          </View>
        </View>

        <View className="shrink-0 rounded-full border border-white/20 bg-black/20 px-3 py-1">
          <Text className="font-sans-bold text-[11px] uppercase tracking-wider text-white">
            {flag}
          </Text>
        </View>
      </View>

      {/* Rodapé: Fechamento, Vencimento e Limite */}
      <View className="z-10 mt-6 flex-row items-end justify-between gap-3 border-t border-white/20 pt-3">
        <View className="flex-row items-center gap-5">
          <View>
            <Text className="font-sans-medium text-[10px] uppercase tracking-wider text-white/70">
              Fecha
            </Text>
            <Text className="mt-0.5 font-sans-bold text-sm text-white tabular-nums">
              Dia {closingDay || "--"}
            </Text>
          </View>

          <View>
            <Text className="font-sans-medium text-[10px] uppercase tracking-wider text-white/70">
              Vence
            </Text>
            <Text className="mt-0.5 font-sans-bold text-sm text-white tabular-nums">
              Dia {dueDay || "--"}
            </Text>
          </View>
        </View>

        {numericLimit !== null && !Number.isNaN(numericLimit) && numericLimit > 0 ? (
          <View className="max-w-[46%] shrink-0 items-end">
            <Text className="font-sans-medium text-[10px] uppercase tracking-wider text-white/70">
              Limite
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className="mt-0.5 font-heading text-sm text-white tabular-nums"
            >
              {formatBRL(numericLimit)}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}
