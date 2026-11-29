import { useReducedMotion } from "react-native-reanimated";
import {
  getStackTransitionOptions,
  getTabsTransitionOptions,
  useNavigationTransitions,
} from "../hooks/useNavigationTransitions";

const mockUseReducedMotion = useReducedMotion as jest.MockedFunction<typeof useReducedMotion>;

describe("Navigation Transitions (TDD)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseReducedMotion.mockReturnValue(false);
  });

  describe("getStackTransitionOptions", () => {
    it("should return slide_from_right with gesture matching when reduced motion is disabled", () => {
      expect(getStackTransitionOptions(false)).toEqual({
        headerShown: false,
        animation: "slide_from_right",
        animationMatchesGesture: true,
      });
    });

    it("should fall back to fade when reduced motion is enabled", () => {
      expect(getStackTransitionOptions(true)).toEqual({
        headerShown: false,
        animation: "fade",
        animationMatchesGesture: true,
      });
    });
  });

  describe("getTabsTransitionOptions", () => {
    it("should return shift animation when reduced motion is disabled", () => {
      expect(getTabsTransitionOptions(false)).toEqual({
        animation: "shift",
      });
    });

    it("should fall back to fade when reduced motion is enabled", () => {
      expect(getTabsTransitionOptions(true)).toEqual({
        animation: "fade",
      });
    });
  });

  describe("useNavigationTransitions", () => {
    it("should return shift tabs and slide_from_right stack options by default", () => {
      const result = useNavigationTransitions();

      expect(result.reducedMotion).toBe(false);
      expect(result.stackScreenOptions).toEqual({
        headerShown: false,
        animation: "slide_from_right",
        animationMatchesGesture: true,
      });
      expect(result.tabsScreenOptions).toEqual({
        animation: "shift",
      });
    });

    it("should return fade options when system reduced motion is enabled", () => {
      mockUseReducedMotion.mockReturnValue(true);
      const result = useNavigationTransitions();

      expect(result.reducedMotion).toBe(true);
      expect(result.stackScreenOptions.animation).toBe("fade");
      expect(result.tabsScreenOptions.animation).toBe("fade");
    });
  });
});
