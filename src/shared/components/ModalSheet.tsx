import * as React from "react";
import {
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
  ViewStyle,
} from "react-native";
import { router } from "expo-router";
import { GestureDetector, PanGestureConfig, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  AnimatedStyle,
  Easing,
  Extrapolation,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Separator } from "@/shared/components/ui/separator";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";
import { hapticFeedback } from "@/shared/utils/haptics";
import {
  computeBodyExpandDragY,
  computeFooterCompensation,
  computeSheetDragY,
  computeSheetMetrics,
  resolveSheetSnapTarget,
  SheetDetent,
} from "@/shared/utils/sheet-gesture";
import { ModalGrabHandle } from "./ModalGrabHandle";

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

interface ModalSheetContextValue {
  topPanConfig: PanGestureConfig | null;
  bodyPanConfig: PanGestureConfig | null;
  isScrollEnabled: boolean;
  footerAnimatedStyle: AnimatedStyle<ViewStyle> | null;
  bodyBottomPadding: number;
}

const ModalSheetContext = React.createContext<ModalSheetContextValue>({
  topPanConfig: null,
  bodyPanConfig: null,
  isScrollEnabled: true,
  footerAnimatedStyle: null,
  bodyBottomPadding: 0,
});

function ActivePanDetector({
  panConfig,
  children,
}: {
  panConfig: PanGestureConfig;
  children: React.ReactElement;
}) {
  const pan = usePanGesture(panConfig);
  return <GestureDetector gesture={pan}>{children}</GestureDetector>;
}

function SheetPanDetector({
  panConfig,
  children,
}: {
  panConfig: PanGestureConfig | null;
  children: React.ReactElement;
}) {
  if (!panConfig) {
    return children;
  }
  return <ActivePanDetector panConfig={panConfig}>{children}</ActivePanDetector>;
}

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
  const { topPanConfig } = React.useContext(ModalSheetContext);

  return (
    <SheetPanDetector panConfig={topPanConfig}>
      <View className={cn("px-5 pb-3 pt-1.5", className)} {...props}>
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
    </SheetPanDetector>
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
  scrollEnabled: scrollEnabledProp,
  ...props
}: ModalSheetBodyProps) {
  const { bodyPanConfig, isScrollEnabled, bodyBottomPadding } = React.useContext(ModalSheetContext);
  const mergedContentContainerStyle =
    bodyBottomPadding > 0
      ? [contentContainerStyle, { paddingBottom: bodyBottomPadding + 20 }]
      : contentContainerStyle;
  const effectiveScrollEnabled =
    scrollEnabledProp !== undefined ? scrollEnabledProp && isScrollEnabled : isScrollEnabled;

  const scrollView = (
    <ScrollView
      className={cn("flex-1", className)}
      style={style}
      contentContainerClassName={cn("p-5 gap-4", contentContainerClassName)}
      contentContainerStyle={mergedContentContainerStyle}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      automaticallyAdjustKeyboardInsets={automaticallyAdjustKeyboardInsets}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      scrollEnabled={effectiveScrollEnabled}
      {...props}
    >
      {children}
    </ScrollView>
  );

  if (!bodyPanConfig) {
    return scrollView;
  }

  return <ActivePanDetector panConfig={bodyPanConfig}>{scrollView}</ActivePanDetector>;
}

export interface ModalSheetFooterProps extends React.ComponentPropsWithoutRef<typeof View> {
  children?: React.ReactNode;
}

export function ModalSheetFooter({ children, className, style, ...props }: ModalSheetFooterProps) {
  const insets = useSafeAreaInsets();
  const { footerAnimatedStyle } = React.useContext(ModalSheetContext);
  const bottomInset = Math.max(insets.bottom, 16);

  return (
    <Animated.View className="bg-background" style={footerAnimatedStyle}>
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
    </Animated.View>
  );
}

export interface ModalSheetProps extends React.ComponentPropsWithoutRef<typeof View> {
  children?: React.ReactNode;
  showGrabHandle?: boolean;
  detents?: [number, number];
  initialDetent?: SheetDetent;
  onClose?: () => void;
  testID?: string;
}

function triggerDetentHaptic() {
  void hapticFeedback.impactLight();
}

export function ModalSheetRoot({
  children,
  showGrabHandle = true,
  detents = [0.6, 0.9],
  initialDetent = "compact",
  onClose,
  className,
  style,
  testID,
  ...props
}: ModalSheetProps) {
  const { height: windowHeight } = useWindowDimensions();
  const reducedMotion = Boolean(useReducedMotion());

  const metrics = React.useMemo(
    () => computeSheetMetrics(windowHeight || 800, detents[0], detents[1]),
    [windowHeight, detents],
  );

  const effectiveInitialDetent: SheetDetent =
    metrics.compactY <= 12 || initialDetent === "expanded" ? "expanded" : "compact";
  const initialY = effectiveInitialDetent === "expanded" ? 0 : metrics.compactY;
  const [settledDetent, setSettledDetent] = React.useState<SheetDetent>(effectiveInitialDetent);

  const translateY = useSharedValue(reducedMotion ? initialY : metrics.maxHeight);
  const entryOpacity = useSharedValue(reducedMotion ? 0 : 1);
  const dragStartY = useSharedValue(initialY);
  const currentDetentSv = useSharedValue<SheetDetent>(effectiveInitialDetent);
  const isCompactSv = useSharedValue(effectiveInitialDetent === "compact");
  const isClosingSv = useSharedValue(false);

  const onCloseRef = React.useRef(onClose);
  React.useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const finishClose = React.useCallback(() => {
    if (onCloseRef.current) {
      onCloseRef.current();
    } else {
      router.back();
    }
  }, []);

  const animateClose = React.useCallback(
    (velocityY = 0) => {
      if (isClosingSv.get()) return;
      isClosingSv.set(true);
      isCompactSv.set(false);

      if (reducedMotion) {
        entryOpacity.set(
          withTiming(
            0,
            { duration: 150, easing: EASE_OUT, reduceMotion: ReduceMotion.System },
            (finished) => {
              if (finished) {
                scheduleOnRN(finishClose);
              }
            },
          ),
        );
        return;
      }

      translateY.set(
        withSpring(
          metrics.maxHeight,
          {
            duration: 280,
            dampingRatio: 1,
            velocity: velocityY,
            overshootClamping: true,
            reduceMotion: ReduceMotion.System,
          },
          (finished) => {
            if (finished) {
              scheduleOnRN(finishClose);
            }
          },
        ),
      );
    },
    [
      entryOpacity,
      finishClose,
      isClosingSv,
      isCompactSv,
      metrics.maxHeight,
      reducedMotion,
      translateY,
    ],
  );

  const expandToFull = React.useCallback(() => {
    if (isClosingSv.get() || currentDetentSv.get() === "expanded") return;
    currentDetentSv.set("expanded");
    isCompactSv.set(false);
    setSettledDetent("expanded");

    if (reducedMotion) {
      translateY.set(0);
      return;
    }

    translateY.set(
      withSpring(0, {
        duration: 300,
        dampingRatio: 0.85,
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [currentDetentSv, isClosingSv, isCompactSv, reducedMotion, translateY]);

  // Entrance animation on mount
  React.useEffect(() => {
    if (reducedMotion) {
      translateY.set(initialY);
      entryOpacity.set(
        withTiming(1, { duration: 150, easing: EASE_OUT, reduceMotion: ReduceMotion.System }),
      );
      return;
    }

    entryOpacity.set(1);
    translateY.set(
      withSpring(initialY, {
        duration: 300,
        dampingRatio: 0.85,
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [entryOpacity, initialY, reducedMotion, translateY]);

  // Expand to full detent automatically when keyboard opens so inputs & footer stay comfortable
  React.useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const sub = Keyboard.addListener(showEvent, expandToFull);
    return () => {
      sub.remove();
    };
  }, [expandToFull]);

  // Intercept Android hardware back button to play the exit animation cleanly
  React.useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      animateClose();
      return true;
    });
    return () => {
      sub.remove();
    };
  }, [animateClose]);

  const topPanConfig = React.useMemo<PanGestureConfig>(
    () => ({
      activeOffsetY: [-8, 8],
      onActivate: () => {
        "worklet";
        if (isClosingSv.get()) return;
        dragStartY.set(translateY.get());
      },
      onUpdate: (e) => {
        "worklet";
        if (isClosingSv.get()) return;
        translateY.set(computeSheetDragY(dragStartY.get(), e.translationY, metrics.maxHeight));
      },
      onDeactivate: (e) => {
        "worklet";
        if (isClosingSv.get()) return;

        const target = resolveSheetSnapTarget({
          currentDetent: currentDetentSv.get(),
          translateY: translateY.get(),
          velocityY: e.velocityY,
          compactY: metrics.compactY,
          maxHeight: metrics.maxHeight,
        });

        if (target === "dismiss") {
          isClosingSv.set(true);
          isCompactSv.set(false);
          scheduleOnRN(triggerDetentHaptic);
          translateY.set(
            withSpring(
              metrics.maxHeight,
              {
                duration: 280,
                dampingRatio: 1,
                velocity: e.velocityY,
                overshootClamping: true,
                reduceMotion: ReduceMotion.System,
              },
              (finished) => {
                if (finished) {
                  scheduleOnRN(finishClose);
                }
              },
            ),
          );
          return;
        }

        const nextDetent: SheetDetent = target;
        const targetY = nextDetent === "expanded" ? 0 : metrics.compactY;
        const detentChanged = currentDetentSv.get() !== nextDetent;
        currentDetentSv.set(nextDetent);
        isCompactSv.set(nextDetent === "compact");
        scheduleOnRN(setSettledDetent, nextDetent);

        if (detentChanged) {
          scheduleOnRN(triggerDetentHaptic);
        }

        translateY.set(
          withSpring(targetY, {
            duration: 300,
            dampingRatio: 0.8,
            velocity: e.velocityY,
            reduceMotion: ReduceMotion.System,
          }),
        );
      },
    }),
    [
      currentDetentSv,
      dragStartY,
      finishClose,
      isClosingSv,
      isCompactSv,
      metrics.compactY,
      metrics.maxHeight,
      translateY,
    ],
  );

  // Active only in compact (0.6): dragging content upward (scroll-down intent) expands to 0.9.
  // Once expanded, this gesture disables permanently and ScrollView takes over.
  const bodyPanConfig = React.useMemo<PanGestureConfig>(
    () => ({
      enabled: isCompactSv,
      activeOffsetY: -8,
      failOffsetY: 12,
      failOffsetX: [-12, 12],
      onActivate: () => {
        "worklet";
        if (isClosingSv.get() || currentDetentSv.get() !== "compact") return;
        dragStartY.set(translateY.get());
      },
      onUpdate: (e) => {
        "worklet";
        if (isClosingSv.get() || currentDetentSv.get() !== "compact") return;
        translateY.set(
          computeBodyExpandDragY(
            dragStartY.get(),
            e.translationY,
            metrics.compactY,
            metrics.maxHeight,
          ),
        );
      },
      onDeactivate: (e) => {
        "worklet";
        if (isClosingSv.get() || currentDetentSv.get() !== "compact") return;

        const target = resolveSheetSnapTarget({
          currentDetent: "compact",
          translateY: translateY.get(),
          velocityY: e.velocityY,
          compactY: metrics.compactY,
          maxHeight: metrics.maxHeight,
        });

        const nextDetent: SheetDetent = target === "expanded" ? "expanded" : "compact";
        const targetY = nextDetent === "expanded" ? 0 : metrics.compactY;

        if (nextDetent === "expanded") {
          currentDetentSv.set("expanded");
          isCompactSv.set(false);
          scheduleOnRN(setSettledDetent, "expanded");
          scheduleOnRN(triggerDetentHaptic);
        }

        translateY.set(
          withSpring(targetY, {
            duration: 300,
            dampingRatio: 0.8,
            velocity: e.velocityY,
            reduceMotion: ReduceMotion.System,
          }),
        );
      },
    }),
    [
      currentDetentSv,
      dragStartY,
      isClosingSv,
      isCompactSv,
      metrics.compactY,
      metrics.maxHeight,
      translateY,
    ],
  );

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    opacity: entryOpacity.get(),
    transform: [{ translateY: translateY.get() }],
  }));

  const backdropAnimatedStyle = useAnimatedStyle(() => {
    const fadeStart = metrics.compactY;
    const fadeEnd = Math.max(metrics.maxHeight, fadeStart + 1);
    const dragFade = interpolate(
      translateY.get(),
      [fadeStart, fadeEnd],
      [1, 0],
      Extrapolation.CLAMP,
    );
    return {
      opacity: entryOpacity.get() * dragFade,
    };
  });

  const footerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: computeFooterCompensation(translateY.get(), metrics.compactY) }],
  }));

  const isScrollEnabled = settledDetent === "expanded";

  const contextValue = React.useMemo<ModalSheetContextValue>(
    () => ({
      topPanConfig,
      bodyPanConfig,
      isScrollEnabled,
      footerAnimatedStyle,
      bodyBottomPadding: settledDetent === "compact" ? metrics.compactY : 0,
    }),
    [
      bodyPanConfig,
      footerAnimatedStyle,
      isScrollEnabled,
      metrics.compactY,
      settledDetent,
      topPanConfig,
    ],
  );

  return (
    <View className="flex-1 justify-end" testID={testID} {...props}>
      <Animated.View
        pointerEvents="box-none"
        style={backdropAnimatedStyle}
        className="absolute inset-0 bg-black/50"
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fechar modal"
          testID="modal-sheet-backdrop"
          className="flex-1"
          onPress={() => animateClose()}
        />
      </Animated.View>

      <Animated.View
        style={[{ height: metrics.maxHeight }, sheetAnimatedStyle, style]}
        className={cn(
          "w-full overflow-hidden rounded-t-[24px] border-t border-border/60 bg-background shadow-2xl",
          className,
        )}
      >
        <ModalSheetContext.Provider value={contextValue}>
          <KeyboardAvoidingView behavior="padding" className="flex-1">
            {showGrabHandle ? (
              <SheetPanDetector panConfig={topPanConfig}>
                <ModalGrabHandle testID="modal-sheet-grab-handle" />
              </SheetPanDetector>
            ) : null}
            {children}
          </KeyboardAvoidingView>
        </ModalSheetContext.Provider>
      </Animated.View>
    </View>
  );
}

export const ModalSheet = Object.assign(ModalSheetRoot, {
  Header: ModalSheetHeader,
  Body: ModalSheetBody,
  Footer: ModalSheetFooter,
  GrabHandle: ModalGrabHandle,
});
