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
    background: "#ECFDF5",
    card: "#D1FAE5",
    popover: "#A7F3D0",
    foreground: "#022C22",
    mutedForeground: "#065F46",
    primary: "#059669",
    primaryHover: "#047857",
    primaryForeground: "#ECFDF5",
    border: "#6EE7B7",
    success: "#059669",
    successForeground: "#ECFDF5",
    warning: "#D97706",
    warningForeground: "#ECFDF5",
    destructive: "#DC2626",
    destructiveForeground: "#ECFDF5",
  },
  dark: {
    background: "#022C22",
    card: "#064E3B",
    popover: "#065F46",
    foreground: "#ECFDF5",
    mutedForeground: "#6EE7B7",
    primary: "#10B981",
    primaryHover: "#34D399",
    primaryForeground: "#022C22",
    border: "#047857",
    success: "#10B981",
    successForeground: "#022C22",
    warning: "#F59E0B",
    warningForeground: "#022C22",
    destructive: "#EF4444",
    destructiveForeground: "#ECFDF5",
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
