import * as React from "react";
import { Platform, TextInput, useColorScheme, type TextInputProps } from "react-native";
import { THEME } from "@/shared/constants/colors";
import { cn } from "@/shared/lib/utils";

const Input = React.forwardRef<React.ElementRef<typeof TextInput>, TextInputProps>(
  ({ className, placeholderTextColor, onFocus, onBlur, editable = true, ...props }, ref) => {
    const [isFocused, setIsFocused] = React.useState(false);
    const colorScheme = useColorScheme() === "dark" ? "dark" : "light";
    const theme = THEME[colorScheme];

    return (
      <TextInput
        ref={ref}
        editable={editable}
        className={cn(
          "h-12 w-full min-w-0 rounded-xl border border-input bg-background px-3.5 font-sans text-base text-foreground",
          isFocused && "border-primary",
          !editable && "opacity-50",
          Platform.select({
            web: "outline-none transition-[color,border-color] selection:bg-primary selection:text-primary-foreground",
            native: "placeholder:text-muted-foreground",
          }),
          className,
        )}
        placeholderTextColor={placeholderTextColor ?? theme.mutedForeground}
        onFocus={(e) => {
          setIsFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          onBlur?.(e);
        }}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";

export { Input };
export type { TextInputProps as InputProps };
