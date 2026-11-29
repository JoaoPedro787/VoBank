import { OpenApiDocument } from "./types";
import { openApiComponents } from "./components";
import { authPaths } from "./paths/auth.paths";
import { peoplePaths } from "./paths/people.paths";
import { creditCardsPaths } from "./paths/credit-cards.paths";
import { purchasesPaths } from "./paths/purchases.paths";
import { dashboardPaths } from "./paths/dashboard.paths";

export function buildOpenApiSpec(serverUrl = "http://localhost:8081"): OpenApiDocument {
  return {
    openapi: "3.0.3",
    info: {
      title: "VóBank API",
      version: "1.0.0",
      description:
        "Documentação OpenAPI da API do VóBank (autenticação JWT, pessoas, cartões de crédito, compras parceladas com rateio e dashboard mensal).",
    },
    servers: [
      {
        url: serverUrl,
        description: "Servidor atual",
      },
    ],
    tags: [
      { name: "Auth", description: "Cadastro, login e perfil do usuário autenticado" },
      { name: "People", description: "Gerenciamento de pessoas para rateio de compras" },
      {
        name: "Credit Cards",
        description: "Gerenciamento de cartões de crédito e ciclos de fatura",
      },
      { name: "Purchases", description: "Lançamento, consulta, edição e exclusão de compras" },
      { name: "Installments", description: "Controle de pagamento das parcelas de rateio" },
      { name: "Dashboard", description: "Resumo financeiro mensal consolidado por pessoa" },
    ],
    paths: {
      ...authPaths,
      ...peoplePaths,
      ...creditCardsPaths,
      ...purchasesPaths,
      ...dashboardPaths,
    },
    components: openApiComponents,
  };
}
