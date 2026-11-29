import * as PopoverPrimitive from "@rn-primitives/popover";
import * as React from "react";
import { Platform, StyleSheet } from "react-native";
import { TextClassContext } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";

const Popover = PopoverPrimitive.Root;
const PopoverTrigger = PopoverPrimitive.Trigger;
const PopoverClose = PopoverPrimitive.Close;

function PopoverContent({
  className,
  align = "end",
  sideOffset = 6,
  portalHost,
  ...props
}: PopoverPrimitive.ContentProps &
  React.RefAttributes<PopoverPrimitive.ContentRef> & {
    portalHost?: string;
  }) {
  return (
    <PopoverPrimitive.Portal hostName={portalHost}>
      <PopoverPrimitive.Overlay
        style={Platform.select({ native: StyleSheet.absoluteFill })}
        className={Platform.select({ web: "fixed inset-0 z-40" })}
      >
        <TextClassContext.Provider value="text-popover-foreground">
          <PopoverPrimitive.Content
            align={align}
            sideOffset={sideOffset}
            className={cn(
              "z-50 w-72 rounded-2xl border border-border bg-popover p-2",
              Platform.select({
                web: "origin-(--radix-popover-content-transform-origin) outline-none animate-in fade-in-0 zoom-in-95",
              }),
              className,
            )}
            {...props}
          />
        </TextClassContext.Provider>
      </PopoverPrimitive.Overlay>
    </PopoverPrimitive.Portal>
  );
}

export { Popover, PopoverClose, PopoverContent, PopoverTrigger };
