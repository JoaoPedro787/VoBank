import { isSwaggerDocsEnabled } from "./env";
import { buildOpenApiSpec } from "./openapi";
import { renderSwaggerUiHtml } from "./swagger-ui";

function docsNotFoundResponse(): Response {
  return Response.json(
    { error: "Documentação disponível apenas em ambiente de desenvolvimento" },
    {
      status: 404,
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
}

function resolveRequestOrigin(request: Request): string {
  try {
    return new URL(request.url).origin;
  } catch {
    return "http://localhost:8081";
  }
}

export function handleSwaggerUiRequest(): Response {
  if (!isSwaggerDocsEnabled()) {
    return docsNotFoundResponse();
  }

  return new Response(renderSwaggerUiHtml("/api/docs/openapi"), {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export function handleOpenApiSpecRequest(request: Request): Response {
  if (!isSwaggerDocsEnabled()) {
    return docsNotFoundResponse();
  }

  const origin = resolveRequestOrigin(request);
  return Response.json(buildOpenApiSpec(origin), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}
