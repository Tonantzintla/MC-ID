import { codeToHtml } from "shiki/bundle/web";

const code = `import { betterAuth } from "better-auth";
import { genericOAuth } from "better-auth/plugins";

export const auth = betterAuth({
  plugins: [
    genericOAuth({
      config: [{
        providerId: "mc-id",
        clientId: process.env.MCID_CLIENT_ID!,
        clientSecret: process.env.MCID_CLIENT_SECRET!,
        discoveryUrl: "https://mc-id.com/.well-known/openid-configuration",
        scopes: ["openid", "profile", "email"],
        tokenEndpointAuth: { method: "client_secret_basic" }
      }]
    })
  ]
});`;

/** The Better Auth example on the homepage, highlighted once when the server starts. */
export const codeSampleHtml = await codeToHtml(code, {
  lang: "typescript",
  themes: { dark: "github-dark", light: "github-light" },
  rootStyle: "background-color: transparent;"
});
