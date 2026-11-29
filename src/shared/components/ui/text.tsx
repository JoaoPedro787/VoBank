import * as Slot from "@rn-primitives/slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { Platform, Text as RNText, type Role } from "react-native";
import { cn } from "@/shared/lib/utils";

const textVariants = cva(
  cn(
    "font-sans text-base text-foreground",
    Platform.select({
      web: "select-text",
    }),
  ),
  {
    variants: {
      variant: {
        default: "",
        h1: cn(
          "font-heading-extrabold text-3xl tracking-tight",
          Platform.select({ web: "scroll-m-20" }),
        ),
        h2: cn("font-heading text-2xl tracking-tight", Platform.select({ web: "scroll-m-20" })),
        h3: cn("font-heading text-xl tracking-tight", Platform.select({ web: "scroll-m-20" })),
        h4: cn("font-heading text-lg tracking-tight", Platform.select({ web: "scroll-m-20" })),
        p: "font-sans text-base leading-relaxed",
        lead: "font-sans text-lg text-muted-foreground",
        large: "font-sans-semibold text-base",
        small: "font-sans-medium text-sm leading-none",
        muted: "font-sans text-xs text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type TextVariantProps = VariantProps<typeof textVariants>;
type TextVariant = NonNullable<TextVariantProps["variant"]>;

const ROLE: Partial<Record<TextVariant, Role>> = {
  h1: "heading",
  h2: "heading",
  h3: "heading",
  h4: "heading",
};

const ARIA_LEVEL: Partial<Record<TextVariant, string>> = {
  h1: "1",
  h2: "2",
  h3: "3",
  h4: "4",
};

const TextClassContext = React.createContext<string | undefined>(undefined);

export type TextProps = React.ComponentProps<typeof RNText> &
  TextVariantProps &
  React.RefAttributes<RNText> & {
    asChild?: boolean;
  };

function Text({ className, asChild = false, variant = "default", ...props }: TextProps) {
  const textClass = React.useContext(TextClassContext);
  const Component = asChild ? Slot.Text : RNText;
  return (
    <Component
      className={cn(textVariants({ variant }), textClass, className)}
      role={variant ? ROLE[variant] : undefined}
      aria-level={variant ? ARIA_LEVEL[variant] : undefined}
      {...props}
    />
  );
}

export { Text, TextClassContext, textVariants };
