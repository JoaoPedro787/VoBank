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

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleRegister = async () => {
    setErrorMessage(null);

    if (name.trim().length < 2) {
      setErrorMessage("O nome deve ter no mínimo 2 caracteres.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMessage("Por favor, insira um e-mail válido.");
      return;
    }
    if (password.length < 6) {
      setErrorMessage("A senha deve ter no mínimo 6 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("As senhas não coincidem.");
      return;
    }

    try {
      setIsSubmitting(true);
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      router.replace("/(tabs)");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao cadastrar conta";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenContainer>
      <View className="w-full gap-7">
        {/* Marca e título direto sobre o fundo */}
        <View className="gap-3">
          <Logo />
          <View className="mt-1 gap-1.5">
            <Text variant="h1" className="text-[32px] leading-tight">
              Criar conta
            </Text>
            <Text variant="muted" className="text-[15px] leading-relaxed">
              Organize seus cartões, parcelas e rateios em poucos segundos.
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
            label="Nome Completo"
            placeholder="Ex: João Silva"
            autoCapitalize="words"
            className="bg-card"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (errorMessage) setErrorMessage(null);
            }}
          />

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
            placeholder="Mínimo de 6 caracteres"
            showPasswordToggle
            className="bg-card"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errorMessage) setErrorMessage(null);
            }}
          />

          <FormField
            label="Confirmar Senha"
            placeholder="Digite a senha novamente"
            showPasswordToggle
            className="bg-card"
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              if (errorMessage) setErrorMessage(null);
            }}
          />
        </View>

        {/* Ações */}
        <View className="gap-4">
          <Button size="lg" className="w-full" loading={isSubmitting} onPress={handleRegister}>
            <Text>Criar conta</Text>
          </Button>

          <Pressable
            onPress={() => router.replace("/(auth)/login")}
            accessibilityRole="button"
            className="items-center py-2 active:opacity-70"
          >
            <Text variant="muted" className="text-sm">
              Já tem uma conta?{" "}
              <Text className="font-sans-semibold text-sm text-primary">Entrar</Text>
            </Text>
          </Pressable>
        </View>
      </View>
    </AuthScreenContainer>
  );
}
