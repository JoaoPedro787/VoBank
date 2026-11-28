import * as React from "react";
import { View } from "react-native";
import { Label } from "@/shared/components/ui/label";
import { Switch as RNRSwitch } from "@/shared/components/ui/switch";
import { cn } from "@/shared/lib/utils";
import { hapticFeedback } from "@/shared/utils/haptics";

export interface SwitchProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  value?: boolean;
  onValueChange?: (value: boolean) => void;
  label?: string;
  disabled?: boolean;
  testID?: string;
  className?: string;
}

export function Switch({
  checked,
  onCheckedChange,
  value,
  onValueChange,
  label,
  disabled = false,
  testID,
  className,
}: SwitchProps) {
  const switchId = React.useId();
  const isChecked = checked ?? value ?? false;

  const handleCheckedChange = (nextValue: boolean) => {
    void hapticFeedback.selection();
    onCheckedChange?.(nextValue);
    onValueChange?.(nextValue);
  };

  const switchElement = (
    <RNRSwitch
      id={switchId}
      checked={isChecked}
      onCheckedChange={handleCheckedChange}
      disabled={disabled}
      testID={testID}
    />
  );

  if (!label) {
    return switchElement;
  }

  return (
    <View className={cn("flex-row items-center gap-2.5", className)}>
      {switchElement}
      <Label
        nativeID={switchId}
        onPress={disabled ? undefined : () => handleCheckedChange(!isChecked)}
        className={cn(disabled && "opacity-50")}
      >
        {label}
      </Label>
    </View>
  );
}
