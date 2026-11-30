import * as React from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderSettingsMenu } from "@/shared/components/HeaderSettingsMenu";
import { Badge } from "@/shared/components/ui/badge";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";

export interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  count?: number;
  rightSlot?: React.ReactNode;
  settingsTestID?: string;
  showSettings?: boolean;
  className?: string;
}

/**
 * Cabeçalho leve integrado diretamente ao fundo da tela (`bg-background`),
 * evitando blocos pesados com borda e preservando a primeira dobra.
 */
export function ScreenHeader({
  title,
  subtitle,
  count,
  rightSlot,
  settingsTestID,
  showSettings = true,
  className,
}: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className={cn("bg-background px-5 pb-3", className)}
      style={{ paddingTop: Math.max(insets.top + 8, 18) }}
    >
      <View className="flex-row items-center justify-between gap-3">
        <View className="min-w-0 flex-1">
          <View className="flex-row items-center gap-2">
            <Text variant="h2" className="text-[26px] leading-tight" numberOfLines={1}>
              {title}
            </Text>
            {typeof count === "number" ? (
              <Badge variant="secondary" className="px-2 py-0.5">
                <Text className="tabular-nums">{String(count)}</Text>
              </Badge>
            ) : null}
          </View>
          {subtitle ? (
            <Text variant="muted" className="mt-0.5 text-[13px]" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View className="shrink-0 flex-row items-center gap-2">
          {rightSlot}
          {showSettings ? <HeaderSettingsMenu testID={settingsTestID} /> : null}
        </View>
      </View>
    </View>
  );
}
