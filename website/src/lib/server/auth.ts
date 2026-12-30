import { dev } from "$app/env";
import { ADDRESS_HEADER, BETTER_AUTH_SECRET, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET } from "$app/env/private";
import { PUBLIC_BASE_URL } from "$app/env/public";
import { getRequestEvent } from "$app/server";
import { apiKey } from "@better-auth/api-key";
import { oauthProvider } from "@better-auth/oauth-provider";
import { passkey } from "@better-auth/passkey";
import { hash as argon2Hash, verify as argon2Verify } from "@node-rs/argon2";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware, isAPIError } from "better-auth/api";
import { betterAuth, type BetterAuthOptions } from "better-auth/minimal";
import { openAPI } from "better-auth/plugins";
import { admin } from "better-auth/plugins/admin";
import { customSession } from "better-auth/plugins/custom-session";
import { jwt } from "better-auth/plugins/jwt";
import { sveltekitCookies } from "better-auth/svelte-kit";
import { eq } from "drizzle-orm";
import { Scope, supportedClaims } from "#lib/scopes";
import { getAdditionalUserInfo } from "#lib/server/additional-user-info";
import { sendEmailChangeConfirmation, sendPasswordResetEmail, sendVerificationEmail } from "#lib/server/email-service";
import { revokeTokensWithoutConsent, revokeUserTokens } from "#lib/server/oauth-revoke";
import { tokenRequestClientId } from "#lib/server/token-client-id";
import { apikey } from "#lib/shared/db/schema";
import { db } from "./db";

const options = {
  appName: "MC-ID",
  baseURL: PUBLIC_BASE_URL,
  secret: BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    transaction: true
  }),
  account: {
    accountLinking: {
      trustedProviders: ["discord"],
      allowDifferentEmails: true
    }
  },
  user: {
    changeEmail: {
      enabled: true,
      sendChangeEmailConfirmation: ({ user, newEmail, url }) => sendEmailChangeConfirmation(user.email, newEmail, url)
    },
    deleteUser: {
      enabled: true
    }
  },
  databaseHooks: {
    user: {
      update: {
        // A ban ends the sessions, but offline_access tokens outlive those.
        after: async (user) => {
          if (user.banned) await revokeUserTokens(user.id);
        }
      },
      delete: {
        // apikey.referenceId has no foreign key, so nothing else removes these.
        after: async (user) => {
          await db.delete(apikey).where(eq(apikey.referenceId, user.id));
        }
      }
    }
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // Cache duration in seconds
      strategy: "jwe"
    }
  },
  emailAndPassword: {
    enabled: true,
    revokeSessionsOnPasswordReset: true,
    password: {
      verify: ({ hash, password }) => argon2Verify(hash, password),
      hash: (password) => argon2Hash(password)
    },
    sendResetPassword: ({ user, url }) => sendPasswordResetEmail(user.email, url)
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: ({ user, url }) => sendVerificationEmail(user.email, url)
  },
  socialProviders: {
    discord: {
      clientId: DISCORD_CLIENT_ID as string,
      clientSecret: DISCORD_CLIENT_SECRET,
      scope: ["identify"],
      disableSignUp: true,
      disableDefaultScope: true,
      prompt: "consent"
    }
  },
  disabledPaths: ["/token"],
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/oauth2/token") {
        // A token issued while the user deauthorized the app must not survive (see revokeTokensWithoutConsent).
        const clientId = tokenRequestClientId(ctx.body, ctx.headers);
        if (clientId) await revokeTokensWithoutConsent(clientId);
      }
      // Any logged-in user can read this endpoint, and developers are promised that their contacts stay private.
      if (ctx.path === "/oauth2/public-client" && !isAPIError(ctx.context.returned)) {
        return ctx.json({ ...(ctx.context.returned as Record<string, unknown>), contacts: undefined });
      }
    })
  },
  plugins: [
    passkey(),
    jwt({
      disableSettingJwtHeader: true,
      jwt: {
        issuer: PUBLIC_BASE_URL // Sets OAuth issuer to https://mc-id.com instead of /api/auth
      }
    }),
    openAPI({
      disableDefaultReference: true
    }),
    oauthProvider({
      silenceWarnings: {
        oauthAuthServerConfig: true,
        openidConfig: true
      },
      loginPage: "/login",
      consentPage: "/dashboard/oauth/authorize",
      grantTypes: ["authorization_code", "refresh_token"],
      allowDynamicClientRegistration: false,
      allowUnauthenticatedClientRegistration: false,
      // Lets web clients use http loopback redirects in local development.
      allowInsecureRedirectUri: (url) => ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname),
      clientPrivileges: async ({ action, user }) => {
        if (!user || action === "configure-client-credentials-scopes") return false;
        if (action !== "create") return true;
        const account = await db.query.user.findFirst({
          where: (table, { eq }) => eq(table.id, user.id),
          columns: { emailVerified: true }
        });
        return account?.emailVerified === true;
      },
      scopes: Object.values(Scope),
      advertisedMetadata: {
        claims_supported: supportedClaims,
        // The dashboard registers public PKCE clients, but "none" is only derived when DCR is open.
        token_endpoint_auth_methods_supported: ["none", "client_secret_basic", "client_secret_post", "private_key_jwt"]
      },
      customUserInfoClaims: ({ user, scopes }) => getAdditionalUserInfo(user, scopes),
      // A refresh in flight during a ban can still store one token. The next refresh with it stops here.
      customTokenResponseFields: ({ user }) => {
        if (user?.banned)
          throw new APIError("BAD_REQUEST", { error: "invalid_grant", error_description: "user is banned" });
        return {};
      }
    }),
    apiKey(),
    admin()
  ],
  advanced: {
    ipAddress: {
      ipAddressHeaders: [(ADDRESS_HEADER || "x-forwarded-for").toLowerCase()]
    },
    useSecureCookies: !dev,
    // Mails and logout notices finish after the response.
    // shortcut: one that still runs when the server stops is lost, await them in the shutdown handler if that matters.
    backgroundTasks: { handler: () => {} }
  }
} satisfies BetterAuthOptions;

export const auth = betterAuth({
  ...options,
  plugins: [
    ...options.plugins,
    customSession(async ({ user, session }) => {
      const primaryMcAccount = await db.query.minecraftAccount.findFirst({
        where: (mc, { eq, and }) => and(eq(mc.userId, user.id), eq(mc.primary, true)),
        orderBy: (mc, { desc }) => desc(mc.createdAt),
        columns: {
          uuid: true,
          username: true
        }
      });

      return { primaryMcAccount, user, session };
    }, options),
    sveltekitCookies(getRequestEvent)
  ]
});

export type Session = typeof auth.$Infer.Session.session;
export type User = typeof auth.$Infer.Session.user;
export type PrimaryMcAccount = NonNullable<typeof auth.$Infer.Session.primaryMcAccount>;
export type Auth = typeof auth;
