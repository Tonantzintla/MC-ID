import { PUBLIC_BASE_URL } from "$app/env/public";
import { oauthProviderClient } from "@better-auth/oauth-provider/client";
import { passkeyClient } from "@better-auth/passkey/client";
import { adminClient, customSessionClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/svelte";
import type { Auth } from "#lib/server/auth";

export const authClient = createAuthClient({
  baseURL: PUBLIC_BASE_URL,
  plugins: [passkeyClient(), customSessionClient<Auth>(), oauthProviderClient(), adminClient()]
});
