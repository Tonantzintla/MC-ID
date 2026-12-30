import { router } from "$api/router";
import { MinecraftUUIDSchema, VerificationCodeSchema } from "$api/schemas";
import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { RequestHeadersPlugin } from "@orpc/server/plugins";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import type { RequestHandler } from "@sveltejs/kit";
import { auth } from "#lib/server/auth";

const handler = new OpenAPIHandler(router, {
  plugins: [
    new RequestHeadersPlugin(),
    new OpenAPIReferencePlugin({
      docsPath: "/",
      specPath: "/openapi.json",
      docsTitle: "Documentation | MC-ID API",
      docsHead: `
        <meta name="description" content="Documentation for the MC-ID API" />
        <meta property="og:title" content="Documentation | MC-ID API" />
        <meta property="og:image" content="${auth.options.baseURL}/assets/images/MC-ID.png" />
      `,
      docsScriptUrl: "https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.89.0",
      schemaConverters: [new ZodToJsonSchemaConverter()],
      specGenerateOptions: {
        info: {
          title: "MC-ID API",
          description: `
The backend API for https://mc-id.com/ that provides authentication for Minecraft accounts.

## Overview
MC-ID allows developers to authenticate Minecraft players in their applications through a simple verification code system. The player sees a 6-digit code in Minecraft and types it into your app, and your app verifies it through our API.

<details>
  <summary>Authentication Flow</summary>
  <p>The typical flow for using the MC-ID API is as follows:</p>
  <ol>
    <li><strong>Request Code</strong>: Your app requests a verification code for a specific Minecraft player UUID</li>
    <li><strong>Player Joins</strong>: The player joins the Minecraft server and gets kicked with a code for each app, listed under the name of that app's API key</li>
    <li><strong>Player Input</strong>: The player provides the code to your application</li>
    <li><strong>Verify Code</strong>: Your app verifies the code to confirm the player's identity</li>
  </ol>
</details>

<details>
  <summary>Error Handling</summary>
  <p>Errors use the HTTP status code and a JSON body with these fields:</p>
  <ul>
    <li><code>defined</code>: <code>true</code> when the error is one of the documented errors for the endpoint</li>
    <li><code>code</code>: Machine-readable error code (e.g., "UNAUTHORIZED", "FORBIDDEN", "TOO_MANY_REQUESTS")</li>
    <li><code>status</code>: HTTP status code</li>
    <li><code>message</code>: Human-readable error message</li>
    <li><code>data</code>: Optional extra context, such as <code>reason</code></li>
  </ul>
</details>

<details>
  <summary>Rate Limiting</summary>
  <p>API keys can be rate limited. When a key exceeds its limit, the API returns 429 with code <code>TOO_MANY_REQUESTS</code>. <code>data.tryAgainIn</code>, when present, is the number of milliseconds until the key can be used again.</p>
</details>
`,
          version: "1",
          contact: {
            name: "Tonantzintla",
            url: "https://github.com/Tonantzintla"
          }
        },
        tags: [
          {
            name: "Codes",
            description: "Authentication code operations for verifying Minecraft players"
          },
          {
            name: "Plugin",
            description: "Minecraft plugin integration endpoints for in-game code display"
          }
        ],
        externalDocs: {
          description: "MC-ID Documentation",
          url: "https://docs.mc-id.com"
        },
        security: [{ "API Key": [] }],
        commonSchemas: {
          MinecraftUUID: {
            schema: MinecraftUUIDSchema
          },
          VerificationCode: {
            schema: VerificationCodeSchema
          }
        },
        components: {
          securitySchemes: {
            "API Key": {
              type: "apiKey",
              in: "header",
              name: "X-API-Key",
              description: "Your application API key. Obtain one from https://mc-id.com/dashboard/developer/keys."
            }
          }
        }
      },
      docsConfig: {
        sources: [
          { url: "/api/openapi.json", title: "MC-ID API", slug: "mc-id-api", default: true },
          { content: await auth.api.generateOpenAPISchema(), title: "Better-Auth API", slug: "better-auth-api" }
        ],
        theme: "deepSpace",
        expandAllModelSections: true,
        defaultOpenAllTags: true,
        showOperationId: true,
        favicon: "/favicon.svg",
        persistAuth: true,
        defaultHttpClient: {
          targetKey: "js",
          clientKey: "fetch"
        }
      }
    })
  ]
});

const handle: RequestHandler = async ({ request }) => {
  const { response } = await handler.handle(request, { prefix: "/api" });

  return response ?? new Response("Not Found", { status: 404 });
};

export const GET = handle;
export const POST = handle;
