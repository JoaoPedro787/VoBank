import { cva, type VariantProps } from "class-variance-authority";
import type { Icon as PhosphorIcon } from "phosphor-react-native";
import * as React from "react";
import { View, type ViewProps } from "react-native";
import { Icon } from "@/shared/components/ui/icon";
import { Text, TextClassContext } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";

const alertVariants = cva("relative w-full flex-row items-start gap-3 rounded-xl border p-3.5", {
  variants: {
    variant: {
      default: "border-border bg-card",
      destructive: "border-destructive/30 bg-destructive/10",
      success: "border-success/30 bg-success/10",
      warning: "border-warning/30 bg-warning/10",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const alertTextVariants = cva("text-foreground", {
  variants: {
    variant: {
      default: "text-foreground",
      destructive: "text-destructive",
      success: "text-success",
      warning: "text-warning",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export type AlertProps = ViewProps &
  VariantProps<typeof alertVariants> & {
    icon?: PhosphorIcon;
    iconClassName?: string;
  };

function Alert({
  className,
  variant = "default",
  children,
  icon,
  iconClassName,
  ...props
}: AlertProps) {
  const semanticTextClass = alertTextVariants({ variant });

  return (
    <TextClassContext.Provider value={semanticTextClass}>
      <View role="alert" className={cn(alertVariants({ variant }), className)} {...props}>
        {icon ? (
          <View className="pt-0.5">
            <Icon as={icon} size={16} className={cn(semanticTextClass, iconClassName)} />
          </View>
        ) : null}
        <View className="flex-1 gap-0.5">{children}</View>
      </View>
    </TextClassContext.Provider>
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn("font-sans-semibold text-sm leading-snug", className)} {...props} />;
}

function AlertDescription({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn("font-sans text-xs leading-relaxed", className)} {...props} />;
}

export { Alert, AlertDescription, AlertTitle, alertVariants };
