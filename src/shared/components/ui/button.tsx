import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { ActivityIndicator, Platform, Pressable, View, useColorScheme } from "react-native";
import { THEME } from "@/shared/constants/colors";
import { cn } from "@/shared/lib/utils";
import { hapticFeedback } from "@/shared/utils/haptics";
import { TextClassContext } from "./text";

const buttonVariants = cva(
  cn(
    "group relative shrink-0 flex-row items-center justify-center gap-2 rounded-xl",
    Platform.select({
      web: "whitespace-nowrap outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none",
    }),
  ),
  {
    variants: {
      variant: {
        default: cn(
          "bg-primary active:bg-primary-hover",
          Platform.select({ web: "hover:bg-primary-hover" }),
        ),
        destructive: cn(
          "bg-destructive active:opacity-90",
          Platform.select({ web: "hover:opacity-90" }),
        ),
        success: cn(
          "bg-success active:bg-primary-hover",
          Platform.select({ web: "hover:bg-primary-hover" }),
        ),
        outline: cn(
          "border border-border bg-background active:bg-accent",
          Platform.select({ web: "hover:bg-accent" }),
        ),
        secondary: cn(
          "border border-border bg-secondary active:bg-accent",
          Platform.select({ web: "hover:bg-accent" }),
        ),
        ghost: cn("bg-transparent active:bg-accent", Platform.select({ web: "hover:bg-accent" })),
        link: "bg-transparent",
      },
      size: {
        default: "h-12 px-5 py-3",
        sm: "h-9 gap-1.5 rounded-xl px-3",
        lg: "h-14 rounded-2xl px-8",
        icon: "h-10 w-10 rounded-xl p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const buttonTextVariants = cva(
  cn(
    "text-center font-sans-semibold text-base text-foreground",
    Platform.select({ web: "pointer-events-none transition-colors" }),
  ),
  {
    variants: {
      variant: {
        default: "text-primary-foreground",
        destructive: "text-destructive-foreground",
        success: "text-success-foreground",
        outline: "text-foreground",
        secondary: "text-secondary-foreground",
        ghost: "text-foreground",
        link: "text-primary underline",
      },
      size: {
        default: "text-base",
        sm: "text-sm",
        lg: "text-lg",
        icon: "text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export type ButtonProps = Omit<React.ComponentProps<typeof Pressable>, "children"> &
  React.RefAttributes<typeof Pressable> &
  VariantProps<typeof buttonVariants> & {
    children?: React.ReactNode;
    loading?: boolean;
  };

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  disabled,
  children,
  onPress,
  ...props
}: ButtonProps) {
  const colorScheme = useColorScheme() === "dark" ? "dark" : "light";
  const theme = THEME[colorScheme];
  const isDisabled = Boolean(disabled || loading);

  const indicatorColor =
    variant === "outline" || variant === "ghost" || variant === "link"
      ? theme.primary
      : variant === "secondary"
        ? theme.foreground
        : theme.primaryForeground;

  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant, size })}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        className={cn(buttonVariants({ variant, size }), isDisabled && "opacity-50", className)}
        disabled={isDisabled}
        onPress={(e) => {
          void hapticFeedback.impactLight();
          onPress?.(e);
        }}
        {...props}
      >
        {loading ? (
          <View className="absolute inset-0 items-center justify-center">
            <ActivityIndicator color={indicatorColor} size="small" />
          </View>
        ) : null}
        {loading ? (
          <View className="flex-row items-center justify-center gap-2 opacity-0">{children}</View>
        ) : (
          children
        )}
      </Pressable>
    </TextClassContext.Provider>
  );
}

export { Button, buttonTextVariants, buttonVariants };
