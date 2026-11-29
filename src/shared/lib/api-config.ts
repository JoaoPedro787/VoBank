import Constants from "expo-constants";
import { Platform } from "react-native";

// TODO: Criar cliente HTTP centralizado com timeout menor para a API (10s)
// TODO: Padronizar mensagens de erro da API para o usuário (evitar expor erros internos, exibir indisponibilidade e detectar falta de conexão com a internet)
export function getBaseApiUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, "");
  }

  if (Platform.OS === "web") {
    return "";
  }

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(":")[0];
    return `http://${ip}:8081`;
  }

  return "http://localhost:8081";
}
