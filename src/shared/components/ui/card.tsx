import * as React from "react";
import { View, type ViewProps } from "react-native";
import { AnimatedScaleFade } from "@/shared/components/AnimatedScaleFade";
import { cn } from "@/shared/lib/utils";
import { Text, TextClassContext } from "./text";

export interface CardProps extends ViewProps {
  animated?: boolean;
}

function Card({ className, animated = false, children, ...props }: CardProps) {
  const content = (
    <TextClassContext.Provider value="text-card-foreground">
      <View
        className={cn("gap-4 rounded-2xl border border-border bg-card p-5", className)}
        {...props}
      >
        {children}
      </View>
    </TextClassContext.Provider>
  );

  if (animated) {
    return <AnimatedScaleFade>{content}</AnimatedScaleFade>;
  }

  return content;
}

function CardHeader({ className, ...props }: ViewProps) {
  return <View className={cn("flex-col gap-1.5", className)} {...props} />;
}

function CardTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return (
    <Text
      variant="h3"
      className={cn("font-heading leading-none tracking-tight text-card-foreground", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<typeof Text>) {
  return (
    <Text variant="muted" className={cn("text-sm text-muted-foreground", className)} {...props} />
  );
}

function CardContent({ className, ...props }: ViewProps) {
  return <View className={cn("gap-3", className)} {...props} />;
}

function CardFooter({ className, ...props }: ViewProps) {
  return <View className={cn("flex-row items-center", className)} {...props} />;
}

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
