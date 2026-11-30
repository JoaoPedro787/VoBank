import * as React from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { WarningCircle } from "phosphor-react-native";
import { AuthScreenContainer } from "@/auth/components/AuthScreenContainer";
import { useAuth } from "@/auth/hooks/use-auth";
import { FormField } from "@/shared/components/FormField";
import { Logo } from "@/shared/components/Logo";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import { Text } from "@/shared/components/ui/text";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleLogin = async () => {
    setErrorMessage(null);

    if (!email.trim()) {
      setErrorMessage("Por favor, insira o seu e-mail.");
      return;
    }
    if (!password) {
      setErrorMessage("Por favor, insira a sua senha.");
      return;
    }

    try {
      setIsSubmitting(true);
      await login({ email: email.trim(), password });
      router.replace("/(tabs)");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao efetuar login";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenContainer>
      <View className="w-full gap-8">
        {/* Marca e título direto sobre o fundo */}
        <View className="gap-3">
          <Logo />
          <View className="mt-1 gap-1.5">
            <Text variant="h1" className="text-[32px] leading-tight">
              Entrar no VóBank
            </Text>
            <Text variant="muted" className="text-[15px] leading-relaxed">
              Acompanhe faturas, cartões compartilhados e quem já quitou no mês.
            </Text>
          </View>
        </View>

        {/* Formulário limpo sem card externo */}
        <View className="gap-4">
          {errorMessage ? (
            <Alert variant="destructive" icon={WarningCircle}>
              <AlertDescription className="font-sans-medium text-sm">
                {errorMessage}
              </AlertDescription>
            </Alert>
          ) : null}

          <FormField
            label="E-mail"
            placeholder="seu.email@exemplo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            className="bg-card"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errorMessage) setErrorMessage(null);
            }}
          />

          <FormField
            label="Senha"
            placeholder="Sua senha"
            showPasswordToggle
            className="bg-card"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errorMessage) setErrorMessage(null);
            }}
          />
        </View>

        {/* Ações */}
        <View className="gap-4">
          <Button size="lg" className="w-full" loading={isSubmitting} onPress={handleLogin}>
            <Text>Entrar</Text>
          </Button>

          <Pressable
            onPress={() => router.push("/(auth)/register")}
            accessibilityRole="button"
            className="items-center py-2 active:opacity-70"
          >
            <Text variant="muted" className="text-sm">
              Não tem uma conta?{" "}
              <Text className="font-sans-semibold text-sm text-primary">Cadastre-se</Text>
            </Text>
          </Pressable>
        </View>
      </View>
    </AuthScreenContainer>
  );
}
