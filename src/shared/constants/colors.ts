export const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{6})$/;

export const PRESET_COLORS = [
  "#3B82F6", // Blue
  "#10B981", // Emerald
  "#8A05BE", // Purple
  "#F59E0B", // Amber
  "#EF4444", // Red
  "#EC4899", // Pink
  "#06B6D4", // Cyan
  "#8B5CF6", // Violet
  "#14B8A6", // Teal
  "#F97316", // Orange
  "#64748B", // Slate
  "#18181B", // Dark
];

export const NAV_THEME = {
  light: {
    background: "hsl(240 20% 96%)",
    border: "hsl(240 6% 90%)",
    card: "hsl(0 0% 100%)",
    notification: "hsl(3 100% 59%)",
    primary: "hsl(211 100% 50%)",
    text: "hsl(240 10% 4%)",
  },
  dark: {
    background: "hsl(240 10% 4%)",
    border: "hsl(240 4% 18%)",
    card: "hsl(240 5% 10%)",
    notification: "hsl(3 100% 59%)",
    primary: "hsl(211 100% 50%)",
    text: "hsl(0 0% 98%)",
  },
} as const;
