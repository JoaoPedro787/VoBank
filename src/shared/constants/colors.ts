export const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{6})$/;

export const OWNER_COLOR = "#059669";

export const PRESET_COLORS = [
  "#059669", // Emerald
  "#10B981", // Mint Emerald
  "#8A05BE", // Purple
  "#F59E0B", // Amber
  "#EF4444", // Red
  "#EC4899", // Pink
  "#06B6D4", // Cyan
  "#8B5CF6", // Violet
  "#14B8A6", // Teal
  "#F97316", // Orange
  "#64748B", // Slate
  "#0284C7", // Sky
  "#022C22", // Deep Forest
];

export const THEME = {
  light: {
    background: "#F6F7F6",
    card: "#FFFFFF",
    popover: "#FFFFFF",
    foreground: "#111614",
    mutedForeground: "#525E58",
    primary: "#059669",
    primaryHover: "#047857",
    primaryForeground: "#FFFFFF",
    border: "#E2E6E4",
    success: "#059669",
    successForeground: "#FFFFFF",
    warning: "#D97706",
    warningForeground: "#FFFFFF",
    destructive: "#DC2626",
    destructiveForeground: "#FFFFFF",
  },
  dark: {
    background: "#0E1210",
    card: "#161C19",
    popover: "#1E2622",
    foreground: "#F2F4F3",
    mutedForeground: "#9AA6A0",
    primary: "#10B981",
    primaryHover: "#34D399",
    primaryForeground: "#071A13",
    border: "#26302B",
    success: "#10B981",
    successForeground: "#071A13",
    warning: "#F59E0B",
    warningForeground: "#071A13",
    destructive: "#EF4444",
    destructiveForeground: "#FFFFFF",
  },
} as const;

export const NAV_THEME = {
  light: {
    background: THEME.light.background,
    border: THEME.light.border,
    card: THEME.light.card,
    notification: THEME.light.destructive,
    primary: THEME.light.primary,
    text: THEME.light.foreground,
  },
  dark: {
    background: THEME.dark.background,
    border: THEME.dark.border,
    card: THEME.dark.card,
    notification: THEME.dark.destructive,
    primary: THEME.dark.primary,
    text: THEME.dark.foreground,
  },
} as const;
