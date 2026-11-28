import * as LabelPrimitive from "@rn-primitives/label";
import * as React from "react";
import { Platform } from "react-native";
import { cn } from "@/shared/lib/utils";

function Label({
  className,
  onPress,
  onLongPress,
  onPressIn,
  onPressOut,
  ...props
}: LabelPrimitive.TextProps & React.RefAttributes<LabelPrimitive.TextRef>) {
  return (
    <LabelPrimitive.Root
      className={cn(
        "flex-row items-center gap-2",
        Platform.select({
          web: "cursor-default select-none",
        }),
      )}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
    >
      <LabelPrimitive.Text
        className={cn("font-sans-medium text-sm leading-none text-foreground", className)}
        {...props}
      />
    </LabelPrimitive.Root>
  );
}

export { Label };
