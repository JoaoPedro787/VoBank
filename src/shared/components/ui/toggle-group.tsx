import * as ToggleGroupPrimitive from "@rn-primitives/toggle-group";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { Platform } from "react-native";
import { Icon, type IconProps } from "@/shared/components/ui/icon";
import { TextClassContext } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";
import { hapticFeedback } from "@/shared/utils/haptics";

const toggleGroupItemVariants = cva(
  cn(
    "flex-row items-center justify-center gap-1.5 rounded-xl border px-3 py-2",
    Platform.select({
      web: "outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
    }),
  ),
  {
    variants: {
      variant: {
        default: "border-border bg-card active:bg-accent",
        outline: "border-border bg-background active:bg-accent",
      },
      size: {
        default: "h-10 px-3",
        sm: "h-8 rounded-lg px-2.5",
        lg: "h-11 px-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleGroupItemVariants> & {
    value?: string | string[];
  }
>({
  variant: "default",
  size: "default",
});

function ToggleGroup({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: ToggleGroupPrimitive.RootProps &
  VariantProps<typeof toggleGroupItemVariants> &
  React.RefAttributes<ToggleGroupPrimitive.RootRef>) {
  return (
    <ToggleGroupPrimitive.Root className={cn("flex-row items-center gap-2", className)} {...props}>
      <ToggleGroupContext.Provider value={{ variant, size, value: props.value }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

function useToggleGroupContext() {
  return React.useContext(ToggleGroupContext);
}

function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  value: itemValue,
  onPress,
  ...props
}: ToggleGroupPrimitive.ItemProps &
  VariantProps<typeof toggleGroupItemVariants> &
  React.RefAttributes<ToggleGroupPrimitive.ItemRef>) {
  const context = useToggleGroupContext();
  const rootContext = ToggleGroupPrimitive.useRootContext?.();
  const activeValue = rootContext?.value ?? context.value;
  const isSelected = ToggleGroupPrimitive.utils.getIsSelected(activeValue, itemValue);

  const resolvedVariant = variant ?? context.variant ?? "default";
  const resolvedSize = size ?? context.size ?? "default";

  return (
    <TextClassContext.Provider
      value={cn(
        "font-sans-semibold text-xs",
        isSelected
          ? resolvedVariant === "outline"
            ? "text-primary font-sans-bold"
            : "text-primary-foreground font-sans-bold"
          : "text-muted-foreground",
      )}
    >
      <ToggleGroupPrimitive.Item
        value={itemValue}
        onPress={(e) => {
          void hapticFeedback.selection();
          onPress?.(e);
        }}
        className={cn(
          toggleGroupItemVariants({ variant: resolvedVariant, size: resolvedSize }),
          isSelected &&
            (resolvedVariant === "outline"
              ? "border-primary bg-primary/15"
              : "border-primary bg-primary"),
          props.disabled && "opacity-50",
          className,
        )}
        {...props}
      >
        {children}
      </ToggleGroupPrimitive.Item>
    </TextClassContext.Provider>
  );
}

function ToggleGroupIcon({ className, ...props }: IconProps) {
  const textClass = React.useContext(TextClassContext);
  return <Icon className={cn("shrink-0", textClass, className)} {...props} />;
}

export { ToggleGroup, ToggleGroupIcon, ToggleGroupItem, toggleGroupItemVariants };
