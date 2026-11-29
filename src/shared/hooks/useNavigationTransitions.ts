import { useReducedMotion } from "react-native-reanimated";

export interface StackTransitionOptions {
  headerShown: false;
  animation: "fade" | "slide_from_right";
  animationMatchesGesture: true;
}

export interface TabsTransitionOptions {
  animation: "fade" | "shift";
}

/**
 * Builds native stack screen options with lateral slide transitions,
 * matching iOS interactive back gestures and falling back to fade under reduced motion.
 */
export function getStackTransitionOptions(reducedMotion: boolean): StackTransitionOptions {
  return {
    headerShown: false,
    animation: reducedMotion ? "fade" : "slide_from_right",
    animationMatchesGesture: true,
  };
}

/**
 * Builds bottom-tab screen options using the shift transition,
 * falling back to fade when reduced motion is enabled.
 */
export function getTabsTransitionOptions(reducedMotion: boolean): TabsTransitionOptions {
  return {
    animation: reducedMotion ? "fade" : "shift",
  };
}

/**
 * Returns screen transition options synchronized with the system reduced-motion preference.
 */
export function useNavigationTransitions() {
  const reducedMotion = Boolean(useReducedMotion());

  return {
    reducedMotion,
    stackScreenOptions: getStackTransitionOptions(reducedMotion),
    tabsScreenOptions: getTabsTransitionOptions(reducedMotion),
  };
}
