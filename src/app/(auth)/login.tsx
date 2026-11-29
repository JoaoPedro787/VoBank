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

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleLogin = async () => {
    setErrorMessage(null);

    // TODO: Adicionar validação no frontend (ex: formato de e-mail, tamanho mínimo de senha) para evitar requisições desnecessárias na API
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
      <View className="mb-8 items-center">
        <Logo className="mb-3.5" />
        <Text variant="h1" className="text-center">
          VóBank
        </Text>
        <Text variant="muted" className="mt-1 text-center text-sm">
          Gerencie suas contas, cartões e divisões com facilidade
        </Text>
      </View>

      <Card className="w-full">
        <CardHeader>
          <CardTitle>Entrar na conta</CardTitle>
          <CardDescription>
            Informe seu e-mail e senha cadastrados para acessar o sistema.
          </CardDescription>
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
            placeholder="Sua senha secreta"
            showPasswordToggle
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errorMessage) setErrorMessage(null);
            }}
          />
        </CardContent>

        <CardFooter className="flex-col gap-3 pt-2">
          <Button className="w-full" loading={isSubmitting} onPress={handleLogin}>
            <Text>Entrar</Text>
          </Button>

          <Button
            variant="ghost"
            className="w-full"
            onPress={() => router.push("/(auth)/register")}
          >
            <Text>Não tem uma conta? Cadastre-se</Text>
          </Button>
        </CardFooter>
      </Card>
    </AuthScreenContainer>
  );
}
