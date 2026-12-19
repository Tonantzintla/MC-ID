import { codeToHtml } from "shiki/bundle/web";

export const code = `import { betterAuth } from "better-auth";
import { oidc } from "better-auth/plugins";

export const auth = betterAuth({
    // ...
    plugins: [
        oidc({
            loginPage: "/sign-in",
            providers: [
                {
                    id: "mc-id",
                    clientId: "...",
                    clientSecret: "...",
                    issuer: "https://mc-id.com",
                }
            ]
        })
    ],
    // ...
});`;

export const html = await codeToHtml(code, {
  lang: "typescript",
  themes: { dark: "github-dark", light: "github-light" },
  rootStyle: "background-color: transparent;"
});
