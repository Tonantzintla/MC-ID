import { error, fail } from "@sveltejs/kit";
import { APIError } from "better-auth/api";
import { and, eq, sql } from "drizzle-orm";
import { superValidate } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters/zod4";
import { db } from "#db";
import type { Scope } from "#lib/scopes";
import { auth } from "#lib/server/auth";
import { oauthClient } from "#lib/shared/db/schema";
import type { MCIDOAuthClient } from "#lib/types/oauth";
import { clientMetadata } from "../oauth-client-metadata";
import { appSchema } from "../schema";
import type { Actions, PageServerLoad } from "./$types";

export const load = (async ({ locals, params, request }) => {
  if (!locals.user) error(401, "Unauthorized");
  const { headers } = request;

  const app: MCIDOAuthClient = await auth.api
    .getOAuthClient({ query: { client_id: params.id }, headers })
    .catch((err) => {
      // The provider answers 401 for someone else's app and 404 for an unknown one.
      if (err instanceof APIError && err.statusCode < 500) error(404, "App not found");
      throw err;
    });
  const metadata = await auth.api.getOpenIdConfig({ headers });

  return {
    appForm: await superValidate(zod(appSchema), {
      defaults: {
        name: app.client_name || "",
        uri: app.client_uri,
        description: app.description || "",
        redirectUris: app.redirect_uris ?? [],
        contacts: app.contacts ?? [],
        tosUri: app.tos_uri,
        policyUri: app.policy_uri,
        scopes: (app.scope?.split(" ") ?? []) as Scope[],
        logoUrl: app.logo_uri,
        applicationType: app.application_type ?? "web",
        tokenEndpointAuthMethod: appSchema.shape.tokenEndpointAuthMethod.parse(
          app.token_endpoint_auth_method ?? "client_secret_basic"
        ),
        jwks: app.jwks ? JSON.stringify(app.jwks, null, 2) : "",
        postLogoutRedirectUris: app.post_logout_redirect_uris ?? [],
        backchannelLogoutUri: app.backchannel_logout_uri,
        backchannelLogoutSessionRequired: app.backchannel_logout_session_required ?? false,
        dpopBoundAccessTokens: app.dpop_bound_access_tokens ?? false
      }
    }),
    appData: app,
    oauthConfiguration: {
      issuer: metadata.issuer,
      discoveryUrl: `${auth.options.baseURL}/.well-known/openid-configuration`,
      authorizationEndpoint: metadata.authorization_endpoint,
      tokenEndpoint: metadata.token_endpoint,
      userInfoEndpoint: metadata.userinfo_endpoint,
      jwksUri: metadata.jwks_uri,
      endSessionEndpoint: metadata.end_session_endpoint
    }
  };
}) satisfies PageServerLoad;

export const actions: Actions = {
  editApp: async (event) => {
    const { request, locals, params } = event;
    if (!locals.user) error(401, "Unauthorized");
    const form = await superValidate(event, zod(appSchema));
    if (!form.valid) return fail(400, { form });

    try {
      await auth.api.adminUpdateOAuthClient({
        headers: request.headers,
        body: { client_id: params.id, update: clientMetadata(form.data) }
      });
    } catch (err) {
      if (err instanceof APIError && err.statusCode < 500) {
        return fail(err.statusCode, {
          form,
          error: err.body?.error_description ?? err.body?.message ?? "Could not save the app. Check your settings."
        });
      }
      throw err;
    }

    // The provider update cannot clear optional fields, and metadata also holds labels only admins may change.
    await db
      .update(oauthClient)
      .set({
        uri: form.data.uri || null,
        tos: form.data.tosUri || null,
        policy: form.data.policyUri || null,
        icon: form.data.logoUrl || null,
        postLogoutRedirectUris: form.data.postLogoutRedirectUris,
        backchannelLogoutUri: form.data.backchannelLogoutUri || null,
        metadata: sql`coalesce(${oauthClient.metadata}, '{}'::jsonb) || ${JSON.stringify({ description: form.data.description })}::jsonb`,
        updatedAt: new Date()
      })
      .where(and(eq(oauthClient.clientId, params.id), eq(oauthClient.userId, locals.user.id)));

    return { form };
  }
};
