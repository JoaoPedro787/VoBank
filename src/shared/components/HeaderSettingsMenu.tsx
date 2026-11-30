import * as React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { DeviceMobile, Gear, Moon, SignOut, Sun } from "phosphor-react-native";
import { useAuth } from "@/auth/hooks/use-auth";
import { Button } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { Separator } from "@/shared/components/ui/separator";
import { Text } from "@/shared/components/ui/text";
import { ToggleGroup, ToggleGroupIcon, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { useTheme, themeStorage, type ThemePreference } from "@/shared/hooks/useTheme";
import { hapticFeedback } from "@/shared/utils/haptics";

export interface HeaderSettingsMenuProps {
  /** Classe extra aplicada ao wrapper do botão de engrenagem */
  className?: string;
  /** Identificador para testes automatizados */
  testID?: string;
}

const THEME_OPTIONS: Array<{
  value: ThemePreference;
  label: string;
  icon: typeof Sun;
}> = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Escuro", icon: Moon },
  { value: "system", label: "Auto", icon: DeviceMobile },
];

/**
 * Menu de configurações em formato popover acionado pelo ícone de engrenagem no header.
 * Oferece alternância de tema (Claro / Escuro / Automático) e ação de encerrar sessão.
 */
export function HeaderSettingsMenu({
  className,
  testID = "header-settings",
}: HeaderSettingsMenuProps) {
  const { user, logout } = useAuth();
  const { isDark, setTheme, toggleColorScheme } = useTheme();

  const [isOpen, setIsOpen] = React.useState(false);
  const [activeTheme, setActiveTheme] = React.useState<ThemePreference>(isDark ? "dark" : "light");

  React.useEffect(() => {
    let isMounted = true;
    void themeStorage.getPreference().then((saved) => {
      if (!isMounted) return;
      if (saved === "light" || saved === "dark" || saved === "system") {
        setActiveTheme(saved);
      } else {
        setActiveTheme(isDark ? "dark" : "light");
      }
    });
    return () => {
      isMounted = false;
    };
  }, [isOpen, isDark]);

  const triggerRef = React.useRef<React.ComponentRef<typeof PopoverTrigger>>(null);

  const handleSelectTheme = (mode: ThemePreference | undefined) => {
    if (!mode) return;
    void hapticFeedback.selection();
    setActiveTheme(mode);
    if (typeof setTheme === "function") {
      setTheme(mode);
      return;
    }
    toggleColorScheme?.();
  };

  const handleLogout = async () => {
    void hapticFeedback.impactLight();
    triggerRef.current?.close?.();
    setIsOpen(false);
    await logout();
    router.replace("/(auth)/login");
  };

  return (
    <View className={className}>
      <Popover onOpenChange={setIsOpen}>
        <PopoverTrigger ref={triggerRef} asChild>
          <Button
            variant="outline"
            size="icon"
            onPress={() => {
              void hapticFeedback.selection();
            }}
            accessibilityRole="button"
            accessibilityLabel="Abrir configurações"
            accessibilityState={{ expanded: isOpen }}
            testID={`${testID}-trigger`}
            className="h-10 w-10 rounded-full border border-border bg-card"
          >
            <Icon as={Gear} size={18} className="text-foreground" />
          </Button>
        </PopoverTrigger>

        <PopoverContent align="end" className="w-72 p-2" testID={`${testID}-popover`}>
          {user ? (
            <>
              <View className="px-3 py-2.5">
                <Text className="font-sans-semibold text-sm text-foreground" numberOfLines={1}>
                  {user.name}
                </Text>
                <Text variant="muted" className="text-xs" numberOfLines={1}>
                  {user.email}
                </Text>
              </View>
              <Separator className="my-1" />
            </>
          ) : null}

          <View className="px-2 py-2">
            <Text variant="muted" className="mb-2 font-sans-medium text-xs">
              Tema do aplicativo
            </Text>
            <ToggleGroup
              type="single"
              value={activeTheme}
              onValueChange={(val) => handleSelectTheme(val as ThemePreference | undefined)}
              className="gap-1.5 rounded-xl bg-background/60 p-1"
            >
              {THEME_OPTIONS.map(({ value, label, icon }) => (
                <ToggleGroupItem
                  key={value}
                  value={value}
                  accessibilityLabel={`Tema ${label}`}
                  testID={`${testID}-theme-${value}`}
                  className="h-9 flex-1 px-2"
                >
                  <ToggleGroupIcon as={icon} size={14} />
                  <Text className="text-xs">{label}</Text>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </View>

          <Separator className="my-1" />

          <PopoverClose asChild>
            <Button
              variant="ghost"
              onPress={handleLogout}
              accessibilityRole="button"
              accessibilityLabel="Sair da conta"
              testID={`${testID}-logout`}
              className="h-10 w-full justify-start gap-2.5 rounded-xl px-3 active:bg-destructive/15"
            >
              <Icon as={SignOut} size={16} className="text-destructive" />
              <Text className="font-sans-semibold text-sm text-destructive">Sair da conta</Text>
            </Button>
          </PopoverClose>
        </PopoverContent>
      </Popover>
    </View>
  );
}

export default HeaderSettingsMenu;
