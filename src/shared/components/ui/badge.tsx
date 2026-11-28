import * as Slot from "@rn-primitives/slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { Platform, View, type ViewProps } from "react-native";
import { cn } from "@/shared/lib/utils";
import { TextClassContext } from "./text";

const badgeVariants = cva(
  cn(
    "shrink-0 flex-row items-center justify-center gap-1 overflow-hidden rounded-full border px-2.5 py-0.5",
    Platform.select({
      web: "w-fit whitespace-nowrap transition-[color,box-shadow]",
    }),
  ),
  {
    variants: {
      variant: {
        default: "border-primary/30 bg-primary/15",
        secondary: "border-border bg-accent",
        destructive: "border-destructive/30 bg-destructive/15",
        outline: "border-border bg-transparent",
        success: "border-success/30 bg-success/15",
        warning: "border-warning/30 bg-warning/15",
        installment: "border-border bg-popover",
        solid: "border-transparent bg-primary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const badgeTextVariants = cva("font-sans-semibold text-xs", {
  variants: {
    variant: {
      default: "text-primary",
      secondary: "text-accent-foreground",
      destructive: "text-destructive",
      outline: "text-foreground",
      success: "text-success",
      warning: "text-warning",
      installment: "text-muted-foreground",
      solid: "text-primary-foreground",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export type BadgeProps = ViewProps &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean;
  };

function Badge({ className, variant = "default", asChild = false, ...props }: BadgeProps) {
  const Component = asChild ? Slot.View : View;
  return (
    <TextClassContext.Provider value={badgeTextVariants({ variant })}>
      <Component className={cn(badgeVariants({ variant }), className)} {...props} />
    </TextClassContext.Provider>
  );
}

export { Badge, badgeTextVariants, badgeVariants };
export type { VariantProps };
