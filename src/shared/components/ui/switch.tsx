import * as SwitchPrimitive from "@rn-primitives/switch";
import * as React from "react";
import { Platform } from "react-native";
import { cn } from "@/shared/lib/utils";

function Switch({
  className,
  checked,
  disabled,
  ...props
}: SwitchPrimitive.RootProps & React.RefAttributes<SwitchPrimitive.RootRef>) {
  return (
    <SwitchPrimitive.Root
      checked={checked}
      disabled={disabled}
      className={cn(
        "h-7 w-12 shrink-0 flex-row items-center rounded-full border px-0.5",
        Platform.select({
          web: "inline-flex outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
        }),
        checked ? "border-primary bg-primary" : "border-border bg-card",
        disabled && "opacity-50",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "h-5 w-5 rounded-full bg-background",
          Platform.select({
            web: "pointer-events-none block transition-transform",
          }),
          checked ? "translate-x-5" : "translate-x-0",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
