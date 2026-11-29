/**
 * Verifica se a documentação Swagger/OpenAPI deve ser exposta nas rotas da API.
 * Habilitada apenas quando APP_ENV está explicitamente configurado como "development".
 */
export function isSwaggerDocsEnabled(): boolean {
  return process.env.APP_ENV?.trim().toLowerCase() === "development";
}
