import { codeToHtml } from "shiki/bundle/web";

export const code = `import { betterAuth } from "better-auth";
import { genericOAuth } from "better-auth/plugins";

export const auth = betterAuth({
  plugins: [
    genericOAuth({
      config: [{
        providerId: "mc-id",
        clientId: process.env.MC_ID_CLIENT_ID!,
        clientSecret: process.env.MC_ID_CLIENT_SECRET!,
        discoveryUrl: "https://mc-id.com/.well-known/openid-configuration",
        scopes: ["openid", "profile"],
        pkce: true,
        tokenEndpointAuth: { method: "client_secret_basic" }
      }]
    })
  ]
});`;

export const html = await codeToHtml(code, {
  lang: "typescript",
  themes: { dark: "github-dark", light: "github-light" },
  rootStyle: "background-color: transparent;"
});
