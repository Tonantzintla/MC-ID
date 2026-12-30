import { fail, redirect } from "@sveltejs/kit";
import { superValidate } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters/zod4";
import { getOAuthQuery } from "#lib/oauth-query";
import { authRequest } from "#lib/server/auth-request";
import type { Actions, PageServerLoad } from "./$types";
import { loginFormSchema, signupFormSchema } from "./schema";

export const load = (async () => {
  return {
    loginForm: await superValidate(zod(loginFormSchema)),
    signupForm: await superValidate(zod(signupFormSchema))
  };
}) satisfies PageServerLoad;

export const actions: Actions = {
  login: async (event) => {
    const form = await superValidate(event, zod(loginFormSchema));
    if (!form.valid) return fail(400, { form });

    const result = await authRequest(
      event,
      "/sign-in/email",
      {
        oauth_query: getOAuthQuery(event.url.searchParams),
        email: form.data.email,
        password: form.data["current-password"]
      },
      "Unable to log in. Check your credentials and try again."
    );
    if (result.error) return fail(result.status, { form, error: result.error });

    // better-auth may return the OAuth client's (already validated) redirect URI.
    redirect(303, result.url ?? "/dashboard", { external: true });
  },

  signup: async (event) => {
    const form = await superValidate(event, zod(signupFormSchema));
    if (!form.valid) return fail(400, { form });

    const result = await authRequest(
      event,
      "/sign-up/email",
      {
        oauth_query: getOAuthQuery(event.url.searchParams),
        name: "",
        email: form.data.email,
        password: form.data["new-password"],
        // Where the link in the verification email ends up.
        callbackURL: "/dashboard"
      },
      "Unable to create your account. Please try again."
    );
    if (result.error) return fail(result.status, { form, error: result.error });

    // better-auth may return the OAuth client's (already validated) redirect URI.
    redirect(303, result.url ?? "/dashboard", { external: true });
  }
};
