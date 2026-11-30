import * as React from "react";
import { View } from "react-native";
import type { Icon as PhosphorIcon } from "phosphor-react-native";
import { Button, type ButtonProps } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";

export interface EmptyStateProps {
  icon: PhosphorIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionVariant?: ButtonProps["variant"];
  actionSize?: ButtonProps["size"];
  className?: string;
  children?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionVariant = "default",
  actionSize = "default",
  className,
  children,
}: EmptyStateProps) {
  return (
    <View className={cn("flex-1 items-center justify-center px-6 py-14", className)}>
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl border border-border bg-card">
        <Icon as={icon} size={28} weight="duotone" className="text-primary" />
      </View>

      <Text variant="h4" className="text-center text-foreground">
        {title}
      </Text>

      <Text
        variant="muted"
        className="mb-6 mt-1.5 max-w-[280px] text-center text-sm leading-relaxed"
      >
        {description}
      </Text>

      {actionLabel && onAction ? (
        <Button variant={actionVariant} size={actionSize} onPress={onAction}>
          <Text>{actionLabel}</Text>
        </Button>
      ) : null}

      {children}
    </View>
  );
}
