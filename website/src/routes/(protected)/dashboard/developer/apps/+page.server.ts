import { error, fail, redirect, type Actions } from "@sveltejs/kit";
import { APIError } from "better-auth/api";
import { superValidate } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters/zod4";
import { auth } from "#lib/server/auth";
import type { PageServerLoad } from "./$types";
import { clientMetadata } from "./oauth-client-metadata";
import { appSchema } from "./schema";

export const load = (async ({ locals, request }) => {
  if (!locals.user) redirect(303, "/login");

  return {
    // The edit page uses the same schema, and forms with the same id share their data.
    appForm: await superValidate(zod(appSchema), { id: "create-app" }),
    appsData: await auth.api.getOAuthClients({ headers: request.headers })
  };
}) satisfies PageServerLoad;

export const actions: Actions = {
  createApp: async (event) => {
    const { request, locals } = event;
    if (!locals.user) error(401, "Unauthorized");
    event.setHeaders({ "cache-control": "no-store" });
    const form = await superValidate(event, zod(appSchema));
    if (!form.valid) return fail(400, { form });

    if (!locals.user.emailVerified) {
      return fail(403, { form, error: "Verify your email address before you create an app." });
    }

    try {
      const createdApp = await auth.api.adminCreateOAuthClient({
        headers: request.headers,
        body: {
          ...clientMetadata(form.data),
          token_endpoint_auth_method: form.data.tokenEndpointAuthMethod,
          jwks: form.data.jwks.trim() ? JSON.parse(form.data.jwks) : undefined,
          require_pkce: true,
          subject_type: "public",
          skip_consent: false,
          enable_end_session: false,
          metadata: { description: form.data.description }
        }
      });
      return {
        form,
        createdApp: {
          client_id: createdApp.client_id,
          client_secret: createdApp.client_secret
        }
      };
    } catch (err) {
      if (err instanceof APIError && err.statusCode < 500) {
        return fail(err.statusCode, {
          form,
          error: err.body?.error_description ?? err.body?.message ?? "Could not create the app. Check your settings."
        });
      }
      throw err;
    }
  }
};
