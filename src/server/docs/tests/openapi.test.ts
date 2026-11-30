import fs from "node:fs";
import path from "node:path";
import { buildOpenApiSpec } from "../openapi";
import { renderSwaggerUiHtml } from "../swagger-ui";
import { isSwaggerDocsEnabled } from "../env";
import { handleOpenApiSpecRequest, handleSwaggerUiRequest } from "../handlers";
import { HttpMethod } from "../types";

const API_ROUTES_DIR = path.resolve(process.cwd(), "src/app/api");
const HTTP_METHODS: readonly HttpMethod[] = ["get", "post", "put", "patch", "delete"];

function listApiRouteFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listApiRouteFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith("+api.ts")) {
      files.push(fullPath);
    }
  }

  return files;
}

function routeFileToOpenApiPath(filePath: string): string {
  const relative = path.relative(API_ROUTES_DIR, filePath).replace(/\\/g, "/");
  const withoutSuffix = relative.replace(/\+api\.ts$/, "");
  const normalized = withoutSuffix.replace(/\[([^\]]+)\]/g, "{$1}");
  return `/api/${normalized}`;
}

function extractExportedMethods(fileContent: string): HttpMethod[] {
  const found: HttpMethod[] = [];
  for (const method of HTTP_METHODS) {
    const upper = method.toUpperCase();
    const pattern = new RegExp(`export\\s+(?:async\\s+)?function\\s+${upper}\\b`);
    if (pattern.test(fileContent)) {
      found.push(method);
    }
  }
  return found;
}

function collectRefs(node: unknown, refs: string[] = []): string[] {
  if (Array.isArray(node)) {
    for (const item of node) {
      collectRefs(item, refs);
    }
    return refs;
  }

  if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      if (key === "$ref" && typeof value === "string") {
        refs.push(value);
      } else {
        collectRefs(value, refs);
      }
    }
  }

  return refs;
}

describe("OpenAPI & Swagger UI Documentation", () => {
  const originalAppEnv = process.env.APP_ENV;

  afterEach(() => {
    if (originalAppEnv === undefined) {
      delete process.env.APP_ENV;
    } else {
      process.env.APP_ENV = originalAppEnv;
    }
  });

  describe("buildOpenApiSpec", () => {
    it("should generate a valid OpenAPI 3.0.3 structure with BearerAuth", () => {
      const spec = buildOpenApiSpec("http://localhost:8081");

      expect(spec.openapi).toBe("3.0.3");
      expect(spec.info.title).toBe("VóBank API");
      expect(spec.servers).toEqual([
        { url: "http://localhost:8081", description: "Servidor atual" },
      ]);
      expect(spec.components.securitySchemes.bearerAuth).toMatchObject({
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      });
      expect(spec.tags.length).toBeGreaterThanOrEqual(6);
    });

    it("should resolve every $ref inside components", () => {
      const spec = buildOpenApiSpec();
      const refs = collectRefs(spec);

      expect(refs.length).toBeGreaterThan(0);

      for (const ref of refs) {
        expect(ref.startsWith("#/components/")).toBe(true);
        const [, , section, name] = ref.split("/");
        const targetMap = spec.components[section as keyof typeof spec.components] as
          Record<string, unknown> | undefined;
        expect(targetMap).toBeDefined();
        expect(targetMap?.[name]).toBeDefined();
      }
    });

    it("should document every endpoint and HTTP method defined under src/app/api/", () => {
      const spec = buildOpenApiSpec();
      const routeFiles = listApiRouteFiles(API_ROUTES_DIR).filter((filePath) => {
        const apiPath = routeFileToOpenApiPath(filePath);
        return apiPath !== "/api/docs" && apiPath !== "/api/docs/openapi";
      });

      expect(routeFiles.length).toBeGreaterThan(0);

      for (const filePath of routeFiles) {
        const apiPath = routeFileToOpenApiPath(filePath);
        const content = fs.readFileSync(filePath, "utf-8");
        const methods = extractExportedMethods(content);

        expect(methods.length).toBeGreaterThan(0);
        expect(spec.paths[apiPath]).toBeDefined();

        for (const method of methods) {
          expect(spec.paths[apiPath]?.[method]).toBeDefined();
        }
      }
    });

    it("should define unique operationIds across all operations", () => {
      const spec = buildOpenApiSpec();
      const operationIds = new Set<string>();

      for (const pathItem of Object.values(spec.paths)) {
        for (const method of HTTP_METHODS) {
          const operation = pathItem[method];
          if (operation) {
            expect(operationIds.has(operation.operationId)).toBe(false);
            operationIds.add(operation.operationId);
          }
        }
      }
    });

    it("should document If-None-Match, 304 NotModified and ETag headers on all authenticated GET endpoints", () => {
      const spec = buildOpenApiSpec();
      const conditionalGetPaths = [
        "/api/auth/me",
        "/api/dashboard",
        "/api/cards",
        "/api/cards/{id}",
        "/api/people",
        "/api/people/{id}",
        "/api/purchases",
        "/api/purchases/{id}",
      ];

      expect(spec.components.responses.NotModified).toBeDefined();

      for (const apiPath of conditionalGetPaths) {
        const getOp = spec.paths[apiPath]?.get;
        expect(getOp).toBeDefined();

        const hasIfNoneMatchParam = getOp?.parameters?.some(
          (param) => param.name === "If-None-Match" && param.in === "header",
        );
        expect(hasIfNoneMatchParam).toBe(true);

        expect(getOp?.responses["304"]).toEqual({ $ref: "#/components/responses/NotModified" });

        const okResponse = getOp?.responses["200"];
        expect(
          okResponse && "headers" in okResponse ? okResponse.headers : undefined,
        ).toMatchObject({
          ETag: expect.any(Object),
          "Cache-Control": expect.any(Object),
          Vary: expect.any(Object),
          "x-request-id": expect.any(Object),
        });
      }
    });

    it("should document x-request-id response header on API operations and shared error responses", () => {
      const spec = buildOpenApiSpec();
      expect(spec.components.responses.InternalServerError.headers?.["x-request-id"]).toBeDefined();
      expect(
        spec.paths["/api/auth/login"]?.post?.responses["200"] &&
          "headers" in spec.paths["/api/auth/login"].post.responses["200"]
          ? spec.paths["/api/auth/login"].post.responses["200"].headers?.["x-request-id"]
          : undefined,
      ).toBeDefined();
    });
  });

  describe("renderSwaggerUiHtml", () => {
    it("should render HTML pointing to the OpenAPI JSON endpoint with persistent auth", () => {
      const html = renderSwaggerUiHtml("/api/docs/openapi");

      expect(html).toContain("<!DOCTYPE html>");
      expect(html).toContain("SwaggerUIBundle");
      expect(html).toContain('"/api/docs/openapi"');
      expect(html).toContain("persistAuthorization: true");
    });
  });

  describe("APP_ENV gating (dev-only exposure)", () => {
    it("should enable Swagger docs only when APP_ENV is development", () => {
      process.env.APP_ENV = "development";
      expect(isSwaggerDocsEnabled()).toBe(true);

      process.env.APP_ENV = "production";
      expect(isSwaggerDocsEnabled()).toBe(false);

      delete process.env.APP_ENV;
      expect(isSwaggerDocsEnabled()).toBe(false);
    });

    it("should return 404 on /api/docs and /api/docs/openapi when not in development", async () => {
      process.env.APP_ENV = "production";

      const uiResponse = handleSwaggerUiRequest();
      expect(uiResponse.status).toBe(404);

      const specResponse = handleOpenApiSpecRequest(
        new Request("http://localhost:8081/api/docs/openapi"),
      );
      expect(specResponse.status).toBe(404);
    });

    it("should serve Swagger UI HTML and OpenAPI JSON with dynamic server origin in development", async () => {
      process.env.APP_ENV = "development";

      const uiResponse = handleSwaggerUiRequest();
      expect(uiResponse.status).toBe(200);
      expect(uiResponse.headers.get("Content-Type")).toContain("text/html");
      const html = await uiResponse.text();
      expect(html).toContain("/api/docs/openapi");

      const specResponse = handleOpenApiSpecRequest(
        new Request("https://vobank.example.dev/api/docs/openapi"),
      );
      expect(specResponse.status).toBe(200);
      expect(specResponse.headers.get("Content-Type")).toContain("application/json");
      const json = await specResponse.json();
      expect(json.openapi).toBe("3.0.3");
      expect(json.servers[0].url).toBe("https://vobank.example.dev");
    });
  });
});
