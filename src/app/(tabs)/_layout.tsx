import { Tabs } from "expo-router";
import { Pressable, View } from "react-native";
import { useColorScheme } from "nativewind";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CreditCard, Receipt, SquaresFour, Users } from "phosphor-react-native";
import { THEME } from "@/shared/constants/colors";
import { useNavigationTransitions } from "@/shared/hooks/useNavigationTransitions";
import { hapticFeedback } from "@/shared/utils/haptics";

function TabBarIconContainer({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  return (
    <View
      className={
        focused
          ? "h-8 w-14 items-center justify-center rounded-full bg-accent"
          : "h-8 w-14 items-center justify-center rounded-full"
      }
    >
      {children}
    </View>
  );
}

export default function TabsLayout() {
  const { colorScheme } = useColorScheme();
  const { tabsScreenOptions } = useNavigationTransitions();
  const theme = THEME[colorScheme === "dark" ? "dark" : "light"];
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenListeners={{
        tabPress: () => {
          void hapticFeedback.selection();
        },
      }}
      screenOptions={{
        ...tabsScreenOptions,
        headerShown: false,
        tabBarButton: ({ ref: _ref, ...props }) => (
          <Pressable {...props} android_ripple={undefined} style={props.style}>
            {props.children}
          </Pressable>
        ),
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          height: 64 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: "Switzer-Semibold",
          fontSize: 11,
          marginTop: 2,
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.mutedForeground,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarIcon: ({ color, focused }) => (
            <TabBarIconContainer focused={focused}>
              <SquaresFour
                size={21}
                color={typeof color === "string" ? color : undefined}
                weight={focused ? "fill" : "regular"}
              />
            </TabBarIconContainer>
          ),
        }}
      />
      <Tabs.Screen
        name="purchases"
        options={{
          title: "Compras",
          tabBarIcon: ({ color, focused }) => (
            <TabBarIconContainer focused={focused}>
              <Receipt
                size={21}
                color={typeof color === "string" ? color : undefined}
                weight={focused ? "fill" : "regular"}
              />
            </TabBarIconContainer>
          ),
        }}
      />
      <Tabs.Screen
        name="cards"
        options={{
          title: "Cartões",
          tabBarIcon: ({ color, focused }) => (
            <TabBarIconContainer focused={focused}>
              <CreditCard
                size={21}
                color={typeof color === "string" ? color : undefined}
                weight={focused ? "fill" : "regular"}
              />
            </TabBarIconContainer>
          ),
        }}
      />
      <Tabs.Screen
        name="people"
        options={{
          title: "Pessoas",
          tabBarIcon: ({ color, focused }) => (
            <TabBarIconContainer focused={focused}>
              <Users
                size={21}
                color={typeof color === "string" ? color : undefined}
                weight={focused ? "fill" : "regular"}
              />
            </TabBarIconContainer>
          ),
        }}
      />
    </Tabs>
  );
}
