import * as React from "react";
import { Pressable, View, type TextInput, type TextInputProps } from "react-native";
import { Eye, EyeSlash } from "phosphor-react-native";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Icon } from "@/shared/components/ui/icon";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";
import { hapticFeedback } from "@/shared/utils/haptics";

export interface FormFieldProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  showPasswordToggle?: boolean;
  containerClassName?: string;
  inputClassName?: string;
}

export const FormField = React.forwardRef<React.ElementRef<typeof TextInput>, FormFieldProps>(
  (
    {
      label,
      error,
      leftIcon,
      rightIcon,
      showPasswordToggle = false,
      secureTextEntry,
      containerClassName,
      className,
      inputClassName,
      nativeID,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const fieldId = nativeID ?? generatedId;
    const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);

    const isSecure = showPasswordToggle ? !isPasswordVisible : secureTextEntry;
    const hasAddon = Boolean(leftIcon || rightIcon || showPasswordToggle);

    return (
      <View className={cn("w-full gap-1.5", containerClassName)}>
        {label ? <Label nativeID={fieldId}>{label}</Label> : null}

        {hasAddon ? (
          <View className="relative w-full flex-row items-center">
            {leftIcon ? (
              <View className="pointer-events-none absolute left-3.5 z-10 items-center justify-center">
                {leftIcon}
              </View>
            ) : null}

            <Input
              ref={ref}
              nativeID={fieldId}
              aria-labelledby={label ? fieldId : undefined}
              secureTextEntry={isSecure}
              className={cn(
                leftIcon ? "pl-10" : undefined,
                rightIcon || showPasswordToggle ? "pr-11" : undefined,
                error && "border-destructive",
                className,
                inputClassName,
              )}
              {...props}
            />

            {rightIcon && !showPasswordToggle ? (
              <View className="absolute right-3 z-10 items-center justify-center">{rightIcon}</View>
            ) : null}

            {showPasswordToggle ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isPasswordVisible ? "Ocultar senha" : "Ver senha"}
                onPress={() => {
                  void hapticFeedback.selection();
                  setIsPasswordVisible((prev) => !prev);
                }}
                hitSlop={8}
                className="absolute right-2.5 z-10 h-8 w-8 items-center justify-center rounded-lg active:bg-accent"
              >
                <Icon
                  as={isPasswordVisible ? EyeSlash : Eye}
                  size={18}
                  className="text-muted-foreground"
                />
              </Pressable>
            ) : null}
          </View>
        ) : (
          <Input
            ref={ref}
            nativeID={fieldId}
            aria-labelledby={label ? fieldId : undefined}
            secureTextEntry={isSecure}
            className={cn(error && "border-destructive", className, inputClassName)}
            {...props}
          />
        )}

        {error ? <Text className="font-sans text-xs text-destructive">{error}</Text> : null}
      </View>
    );
  },
);

FormField.displayName = "FormField";
