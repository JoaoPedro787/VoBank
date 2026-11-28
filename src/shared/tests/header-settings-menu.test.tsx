import * as React from "react";
import { router } from "expo-router";
import { HeaderSettingsMenu } from "../components/HeaderSettingsMenu";
import { useAuth } from "@/auth/hooks/use-auth";
import { useTheme, themeStorage } from "@/shared/hooks/useTheme";
import { hapticFeedback } from "@/shared/utils/haptics";

jest.mock("expo-router", () => ({
  router: {
    replace: jest.fn(),
  },
}));

jest.mock("@/auth/hooks/use-auth", () => ({
  useAuth: jest.fn(),
}));

jest.mock("@/shared/hooks/useTheme", () => ({
  useTheme: jest.fn(),
  themeStorage: {
    getPreference: jest.fn(),
    savePreference: jest.fn(),
  },
}));

jest.mock("@/shared/utils/haptics", () => ({
  hapticFeedback: {
    selection: jest.fn(),
    impactLight: jest.fn(),
  },
}));

type ElementNode = {
  type?: unknown;
  props?: Record<string, unknown> & { children?: unknown };
};

function findElementByTestId(node: unknown, testID: string): ElementNode | null {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElementByTestId(child, testID);
      if (found) return found;
    }
    return null;
  }

  const el = node as ElementNode;
  if (el.props?.testID === testID) {
    return el;
  }

  if (el.props?.children !== undefined) {
    return findElementByTestId(el.props.children, testID);
  }

  return null;
}

function findToggleGroup(node: unknown): ElementNode | null {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findToggleGroup(child);
      if (found) return found;
    }
    return null;
  }

  const el = node as ElementNode;
  if (el.props?.type === "single" && typeof el.props?.onValueChange === "function") {
    return el;
  }

  if (el.props?.children !== undefined) {
    return findToggleGroup(el.props.children);
  }

  return null;
}

describe("HeaderSettingsMenu (TDD & Unit)", () => {
  const mockLogout = jest.fn();
  const mockSetTheme = jest.fn();
  const mockToggleColorScheme = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.Mock).mockReturnValue({
      user: { id: "user-1", name: "João Silva", email: "joao@vobank.app" },
      logout: mockLogout,
    });
    (useTheme as jest.Mock).mockReturnValue({
      colorScheme: "light",
      isDark: false,
      setTheme: mockSetTheme,
      toggleColorScheme: mockToggleColorScheme,
    });
    (themeStorage.getPreference as jest.Mock).mockResolvedValue("light");
    jest.spyOn(React, "useEffect").mockImplementation(() => {});
    jest.spyOn(React, "useRef").mockReturnValue({ current: { close: jest.fn() } });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function mockStates({ isOpen = false, activeTheme = "light" } = {}) {
    const setIsOpen = jest.fn();
    const setActiveTheme = jest.fn();

    let callIndex = 0;
    (jest.spyOn(React, "useState") as jest.Mock).mockImplementation((init: unknown) => {
      const idx = callIndex++;
      if (idx === 0) return [isOpen, setIsOpen];
      if (idx === 1) return [activeTheme, setActiveTheme];
      return [typeof init === "function" ? (init as () => unknown)() : init, jest.fn()];
    });

    return { setIsOpen, setActiveTheme };
  }

  it("should render gear trigger button with accessible label inside Popover", () => {
    mockStates({ isOpen: false });

    const tree = HeaderSettingsMenu({ testID: "header-settings" });
    const trigger = findElementByTestId(tree, "header-settings-trigger");
    const popover = findElementByTestId(tree, "header-settings-popover");

    expect(trigger).not.toBeNull();
    expect(trigger?.props?.accessibilityRole).toBe("button");
    expect(trigger?.props?.accessibilityLabel).toBe("Abrir configurações");
    expect(trigger?.props?.accessibilityState).toEqual({ expanded: false });
    expect(popover).not.toBeNull();
  });

  it("should trigger selection haptic when gear trigger is pressed", () => {
    mockStates({ isOpen: false });

    const tree = HeaderSettingsMenu({ testID: "header-settings" });
    const trigger = findElementByTestId(tree, "header-settings-trigger");

    (trigger?.props?.onPress as () => void)();

    expect(hapticFeedback.selection).toHaveBeenCalledTimes(1);
  });

  it("should render theme options in ToggleGroup and logout action in popover", () => {
    mockStates({ isOpen: true, activeTheme: "light" });

    const tree = HeaderSettingsMenu({ testID: "header-settings" });
    const popover = findElementByTestId(tree, "header-settings-popover");
    const lightBtn = findElementByTestId(tree, "header-settings-theme-light");
    const darkBtn = findElementByTestId(tree, "header-settings-theme-dark");
    const systemBtn = findElementByTestId(tree, "header-settings-theme-system");
    const logoutBtn = findElementByTestId(tree, "header-settings-logout");

    expect(popover).not.toBeNull();
    expect(lightBtn).not.toBeNull();
    expect(darkBtn).not.toBeNull();
    expect(systemBtn).not.toBeNull();
    expect(logoutBtn).not.toBeNull();
    expect(logoutBtn?.props?.accessibilityLabel).toBe("Sair da conta");
  });

  it("should update theme preference via setTheme when ToggleGroup value changes", () => {
    const { setActiveTheme } = mockStates({ isOpen: true, activeTheme: "light" });

    const tree = HeaderSettingsMenu({ testID: "header-settings" });
    const toggleGroup = findToggleGroup(tree);
    expect(toggleGroup).not.toBeNull();

    (toggleGroup?.props?.onValueChange as (val: string | undefined) => void)("dark");
    expect(hapticFeedback.selection).toHaveBeenCalled();
    expect(setActiveTheme).toHaveBeenCalledWith("dark");
    expect(mockSetTheme).toHaveBeenCalledWith("dark");

    (toggleGroup?.props?.onValueChange as (val: string | undefined) => void)("system");
    expect(setActiveTheme).toHaveBeenCalledWith("system");
    expect(mockSetTheme).toHaveBeenCalledWith("system");
  });

  it("should fallback to toggleColorScheme when setTheme is not provided", () => {
    (useTheme as jest.Mock).mockReturnValue({
      colorScheme: "light",
      isDark: false,
      toggleColorScheme: mockToggleColorScheme,
    });
    mockStates({ isOpen: true, activeTheme: "light" });

    const tree = HeaderSettingsMenu({ testID: "header-settings" });
    const toggleGroup = findToggleGroup(tree);

    (toggleGroup?.props?.onValueChange as (val: string | undefined) => void)("dark");

    expect(mockToggleColorScheme).toHaveBeenCalledTimes(1);
  });

  it("should close popover, call logout, and redirect to login when logout item is pressed", async () => {
    mockLogout.mockResolvedValueOnce(undefined);
    const { setIsOpen } = mockStates({ isOpen: true, activeTheme: "dark" });

    const tree = HeaderSettingsMenu({ testID: "header-settings" });
    const logoutBtn = findElementByTestId(tree, "header-settings-logout");

    await (logoutBtn?.props?.onPress as () => Promise<void>)();

    expect(hapticFeedback.impactLight).toHaveBeenCalledTimes(1);
    expect(setIsOpen).toHaveBeenCalledWith(false);
    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(router.replace).toHaveBeenCalledWith("/(auth)/login");
  });
});
