import { fail } from "@sveltejs/kit";
import { superValidate } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters/zod4";
import { authRequest } from "#lib/server/auth-request";
import type { Actions, PageServerLoad } from "./$types";
import { forgotPasswordSchema } from "./schema";

export const load = (async () => {
  return {
    forgotPasswordForm: await superValidate(zod(forgotPasswordSchema))
  };
}) satisfies PageServerLoad;

export const actions: Actions = {
  request: async (event) => {
    const form = await superValidate(event, zod(forgotPasswordSchema));
    if (!form.valid) return fail(400, { form });

    const result = await authRequest(
      event,
      "/request-password-reset",
      { email: form.data.email, redirectTo: "/login/reset-password" },
      "Could not send a reset link. Please try again."
    );
    if (result.error) return fail(result.status, { form, error: result.error });

    return { form };
  }
};
