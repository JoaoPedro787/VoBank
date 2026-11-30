import { Stack } from "expo-router";

export default function ModalsLayout() {
  return (
    <Stack
      screenOptions={{
        presentation: "transparentModal",
        animation: "none",
        headerShown: false,
        contentStyle: { backgroundColor: "transparent" },
      }}
    />
  );
}
