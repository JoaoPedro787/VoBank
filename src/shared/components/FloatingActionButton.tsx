import * as React from "react";
import { Platform, Pressable, View } from "react-native";
import type { Icon as PhosphorIcon } from "phosphor-react-native";
import { Plus } from "phosphor-react-native";
import { Icon } from "@/shared/components/ui/icon";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";
import { hapticFeedback } from "@/shared/utils/haptics";

export interface FloatingActionButtonProps {
  onPress: () => void;
  label?: string;
  icon?: PhosphorIcon;
  accessibilityLabel: string;
  testID?: string;
  className?: string;
}

export function FloatingActionButton({
  onPress,
  label,
  icon = Plus,
  accessibilityLabel,
  testID,
  className,
}: FloatingActionButtonProps) {
  return (
    <View pointerEvents="box-none" className={cn("absolute bottom-5 right-5 z-20", className)}>
      <Pressable
        onPress={() => {
          void hapticFeedback.impactLight();
          onPress();
        }}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        style={Platform.select({
          ios: {
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.18,
            shadowRadius: 12,
          },
          android: {
            elevation: 6,
          },
          web: {
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.18)",
          },
        })}
        className={cn(
          "h-14 flex-row items-center justify-center gap-2 rounded-full bg-primary active:scale-95 active:bg-primary-hover",
          label ? "px-5" : "w-14",
        )}
      >
        <Icon as={icon} size={20} weight="bold" className="text-primary-foreground" />
        {label ? (
          <Text className="font-sans-bold text-sm text-primary-foreground">{label}</Text>
        ) : null}
      </Pressable>
    </View>
  );
}
