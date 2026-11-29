import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { NAV_THEME, THEME } from "./colors";

export { NAV_THEME, THEME };

export const LightNavTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    ...NAV_THEME.light,
  },
};

export const DarkNavTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    ...NAV_THEME.dark,
  },
};
