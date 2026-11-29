import { Stack } from "expo-router";
import { useNavigationTransitions } from "@/shared/hooks/useNavigationTransitions";

export default function AuthLayout() {
  const { stackScreenOptions } = useNavigationTransitions();

  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
    </Stack>
  );
}
