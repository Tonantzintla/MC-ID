import { PUBLIC_BASE_URL } from "$app/env/public";
import { apiKeyClient } from "@better-auth/api-key/client";
import { oauthProviderClient } from "@better-auth/oauth-provider/client";
import { passkeyClient } from "@better-auth/passkey/client";
import { adminClient, customSessionClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/svelte";
import type { Auth } from "#lib/server/auth";

export const authClient = createAuthClient({
  /** The base URL of the server (optional if you're using the same domain) */
  baseURL: PUBLIC_BASE_URL,
  plugins: [passkeyClient(), apiKeyClient(), customSessionClient<Auth>(), oauthProviderClient(), adminClient()]
});
