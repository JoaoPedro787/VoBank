import "../styles/global.css";
import * as React from "react";
import { PortalHost } from "@rn-primitives/portal";
import { useFonts } from "expo-font";
import { Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { IconContext, Warning, WarningCircle, CheckCircle } from "phosphor-react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { configureReanimatedLogger, ReanimatedLogLevel } from "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Toaster } from "sonner-native";
import { AuthProvider } from "@/auth/hooks/use-auth";
import { notificationService } from "@/notifications/services/notification.service";
import { QueryProvider } from "@/shared/providers/QueryProvider";
import { DarkNavTheme, LightNavTheme, THEME } from "@/shared/constants/theme";
import { useNavigationTransitions } from "@/shared/hooks/useNavigationTransitions";
import { useTheme } from "@/shared/hooks/useTheme";
import cabinetGroteskBold from "../../assets/fonts/CabinetGrotesk-Bold.otf";
import cabinetGroteskExtrabold from "../../assets/fonts/CabinetGrotesk-Extrabold.otf";
import switzerBold from "../../assets/fonts/Switzer-Bold.otf";
import switzerMedium from "../../assets/fonts/Switzer-Medium.otf";
import switzerRegular from "../../assets/fonts/Switzer-Regular.otf";
import switzerSemibold from "../../assets/fonts/Switzer-Semibold.otf";

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const { isDark, initTheme } = useTheme();
  const { stackScreenOptions } = useNavigationTransitions();
  const theme = THEME[isDark ? "dark" : "light"];

  const [fontsLoaded, fontError] = useFonts({
    "CabinetGrotesk-Bold": cabinetGroteskBold,
    "CabinetGrotesk-Extrabold": cabinetGroteskExtrabold,
    "Switzer-Regular": switzerRegular,
    "Switzer-Medium": switzerMedium,
    "Switzer-Semibold": switzerSemibold,
    "Switzer-Bold": switzerBold,
  });

  React.useEffect(() => {
    notificationService.initNotifications();
    void initTheme();
  }, []);

  React.useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <IconContext.Provider value={{ weight: "regular" }}>
          <QueryProvider>
            <AuthProvider>
              <ThemeProvider value={isDark ? DarkNavTheme : LightNavTheme}>
                <StatusBar style={isDark ? "light" : "dark"} />
                <Stack screenOptions={stackScreenOptions}>
                  <Stack.Screen name="index" options={{ headerShown: false }} />
                  <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                  <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                  <Stack.Screen
                    name="(modals)"
                    options={{
                      presentation: "formSheet",
                      sheetAllowedDetents: [0.6, 0.9],
                      sheetGrabberVisible: true,
                      sheetCornerRadius: 24,
                      headerShown: false,
                    }}
                  />
                </Stack>
                <Toaster
                  position="top-center"
                  theme={isDark ? "dark" : "light"}
                  icons={{
                    success: <CheckCircle size={18} color={theme.success} weight="regular" />,
                    error: <WarningCircle size={18} color={theme.destructive} weight="regular" />,
                    warning: <Warning size={18} color={theme.warning} weight="regular" />,
                  }}
                  toastOptions={{
                    style: {
                      backgroundColor: theme.popover,
                      borderColor: theme.border,
                      borderWidth: 1,
                      borderRadius: 14,
                    },
                    titleStyle: {
                      color: theme.foreground,
                      fontFamily: "Switzer-Medium",
                    },
                    descriptionStyle: {
                      color: theme.mutedForeground,
                      fontFamily: "Switzer-Regular",
                    },
                  }}
                />
                <PortalHost />
              </ThemeProvider>
            </AuthProvider>
          </QueryProvider>
        </IconContext.Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
