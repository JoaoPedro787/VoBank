import * as React from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Separator } from "@/shared/components/ui/separator";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";
import { ModalGrabHandle } from "./ModalGrabHandle";

export interface ModalSheetHeaderProps extends React.ComponentPropsWithoutRef<typeof View> {
  title?: string;
  subtitle?: string;
  onClose?: () => void;
  showCloseButton?: boolean;
  children?: React.ReactNode;
}

export function ModalSheetHeader({
  title,
  subtitle,
  onClose: _onClose,
  showCloseButton: _showCloseButton,
  children,
  className,
  ...props
}: ModalSheetHeaderProps) {
  return (
    <View className={cn("px-5 pb-3 pt-3", className)} {...props}>
      <View>
        {title ? (
          <Text variant="h3" numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
        ) : null}
        {subtitle ? (
          <Text variant="muted" className="mt-0.5 text-xs" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {children}
      <Separator className="mt-3" />
    </View>
  );
}

export interface ModalSheetBodyProps extends React.ComponentPropsWithoutRef<typeof ScrollView> {
  children?: React.ReactNode;
  contentContainerClassName?: string;
}

export function ModalSheetBody({
  children,
  className,
  contentContainerClassName,
  contentContainerStyle,
  style,
  showsVerticalScrollIndicator = false,
  keyboardShouldPersistTaps = "handled",
  automaticallyAdjustKeyboardInsets = Platform.OS === "ios",
  ...props
}: ModalSheetBodyProps) {
  return (
    <ScrollView
      className={cn("flex-1", className)}
      style={style}
      contentContainerClassName={cn("p-5 gap-4", contentContainerClassName)}
      contentContainerStyle={contentContainerStyle}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      automaticallyAdjustKeyboardInsets={automaticallyAdjustKeyboardInsets}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      {...props}
    >
      {children}
    </ScrollView>
  );
}

export interface ModalSheetFooterProps extends React.ComponentPropsWithoutRef<typeof View> {
  children?: React.ReactNode;
}

export function ModalSheetFooter({ children, className, style, ...props }: ModalSheetFooterProps) {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 16);

  return (
    <View className="bg-background">
      <Separator />
      <View
        className={cn(
          "flex-row items-center justify-center gap-3 bg-background px-5 pt-3",
          className,
        )}
        style={[{ paddingBottom: bottomInset }, style]}
        {...props}
      >
        {children}
      </View>
    </View>
  );
}

export interface ModalSheetProps extends React.ComponentPropsWithoutRef<typeof View> {
  children?: React.ReactNode;
  showGrabHandle?: boolean;
  testID?: string;
}

export function ModalSheetRoot({
  children,
  showGrabHandle = true,
  className,
  testID,
  ...props
}: ModalSheetProps) {
  return (
    <View className={cn("flex-1 bg-background", className)} testID={testID} {...props}>
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        {Platform.OS === "android" && showGrabHandle ? <ModalGrabHandle className="py-2" /> : null}
        {children}
      </KeyboardAvoidingView>
    </View>
  );
}

export const ModalSheet = Object.assign(ModalSheetRoot, {
  Header: ModalSheetHeader,
  Body: ModalSheetBody,
  Footer: ModalSheetFooter,
  GrabHandle: ModalGrabHandle,
});
