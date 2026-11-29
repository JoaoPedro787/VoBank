import * as React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { WarningCircle } from "phosphor-react-native";
import { AuthScreenContainer } from "@/auth/components/AuthScreenContainer";
import { useAuth } from "@/auth/hooks/use-auth";
import { FormField } from "@/shared/components/FormField";
import { Logo } from "@/shared/components/Logo";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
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
      <View className="mb-6 items-center">
        <Logo className="mb-3.5" />
        <Text variant="h1" className="text-center">
          Criar Conta
        </Text>
        <Text variant="muted" className="mt-1 text-center text-sm">
          Comece a organizar suas finanças em poucos segundos
        </Text>
      </View>

      <Card className="w-full">
        <CardHeader>
          <CardTitle>Cadastro</CardTitle>
          <CardDescription>Preencha os dados abaixo para criar sua conta gratuita.</CardDescription>
        </CardHeader>

        <CardContent className="gap-4">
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
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              if (errorMessage) setErrorMessage(null);
            }}
          />
        </CardContent>

        <CardFooter className="flex-col gap-3 pt-2">
          <Button className="w-full" loading={isSubmitting} onPress={handleRegister}>
            <Text>Cadastrar</Text>
          </Button>

          <Button
            variant="ghost"
            className="w-full"
            onPress={() => router.replace("/(auth)/login")}
          >
            <Text>Já tem uma conta? Entrar</Text>
          </Button>
        </CardFooter>
      </Card>
    </AuthScreenContainer>
  );
}
