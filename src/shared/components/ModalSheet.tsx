import * as React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
} from "react-native";
import { Portal } from "@rn-primitives/portal";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Separator } from "@/shared/components/ui/separator";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";
import { ModalGrabHandle } from "./ModalGrabHandle";

const ModalSheetControlledContext = React.createContext(false);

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
  const isControlledSheet = React.useContext(ModalSheetControlledContext);
  const { height: windowHeight } = useWindowDimensions();

  return (
    <ScrollView
      className={cn(isControlledSheet ? "w-full" : "flex-1", className)}
      style={[
        isControlledSheet ? { flexGrow: 0, maxHeight: Math.round(windowHeight * 0.58) } : undefined,
        style,
      ]}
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
        className={cn("flex-row items-center justify-end gap-3 bg-background px-5 pt-3", className)}
        style={[{ paddingBottom: bottomInset }, style]}
        {...props}
      >
        {children}
      </View>
    </View>
  );
}

export type ModalSheetSnapPoint = "half" | "full" | { fraction: number } | { height: number };

export interface ModalSheetProps extends React.ComponentPropsWithoutRef<typeof View> {
  children?: React.ReactNode;
  showGrabHandle?: boolean;
  isPresented?: boolean;
  onDismiss?: () => void;
  snapPoints?: ModalSheetSnapPoint[];
  testID?: string;
}

export function ModalSheetRoot({
  children,
  showGrabHandle = true,
  isPresented,
  onDismiss,
  snapPoints: _snapPoints,
  className,
  testID,
  ...props
}: ModalSheetProps) {
  const { height: windowHeight } = useWindowDimensions();
  const translateY = useSharedValue(windowHeight);

  const handleDismiss = React.useCallback(() => {
    onDismiss?.();
  }, [onDismiss]);

  React.useEffect(() => {
    if (isPresented) {
      translateY.value = withSpring(0, { damping: 24, stiffness: 260 });
    } else {
      translateY.value = windowHeight;
    }
  }, [isPresented, translateY, windowHeight]);

  const panGesture = React.useMemo(
    () =>
      Gesture.Pan()
        .onUpdate((event) => {
          if (event.translationY > 0) {
            translateY.value = event.translationY;
          }
        })
        .onEnd((event) => {
          if (event.translationY > 80 || event.velocityY > 500) {
            translateY.value = withTiming(windowHeight, { duration: 180 }, (finished) => {
              if (finished) {
                runOnJS(handleDismiss)();
              }
            });
          } else {
            translateY.value = withSpring(0, { damping: 24, stiffness: 260 });
          }
        }),
    [handleDismiss, translateY, windowHeight],
  );

  const animatedSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (isPresented !== undefined) {
    if (!isPresented) {
      return null;
    }

    return (
      <ModalSheetControlledContext.Provider value={true}>
        <Portal name={testID ?? "modal-sheet"}>
          <View className="absolute inset-0 z-50 justify-end" testID={testID}>
            <Pressable
              className="absolute inset-0 bg-[#022C22]/60"
              onPress={handleDismiss}
              accessibilityLabel="Fechar"
              testID={testID ? `${testID}-backdrop` : undefined}
            />
            <Animated.View
              style={animatedSheetStyle}
              className={cn(
                "w-full overflow-hidden rounded-t-3xl border-t border-border bg-background",
                className,
              )}
              {...props}
            >
              {showGrabHandle ? (
                <GestureDetector gesture={panGesture}>
                  <View>
                    <ModalGrabHandle />
                  </View>
                </GestureDetector>
              ) : null}
              {children}
            </Animated.View>
          </View>
        </Portal>
      </ModalSheetControlledContext.Provider>
    );
  }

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
