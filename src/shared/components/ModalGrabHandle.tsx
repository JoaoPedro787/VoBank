import * as React from "react";
import { View } from "react-native";
import { cn } from "@/shared/lib/utils";

export interface ModalGrabHandleProps extends React.ComponentPropsWithoutRef<typeof View> {
  className?: string;
  pillClassName?: string;
}

export function ModalGrabHandle({ className, pillClassName, ...props }: ModalGrabHandleProps) {
  return (
    <View
      accessible={true}
      accessibilityRole="adjustable"
      accessibilityLabel="Alça do painel"
      accessibilityHint="Arraste para cima para expandir ou para baixo para encolher ou fechar"
      className={cn("min-h-[44px] w-full items-center justify-center py-2.5", className)}
      {...props}
    >
      <View className={cn("h-[5px] w-10 rounded-full bg-border", pillClassName)} />
    </View>
  );
}
