import { fail, redirect } from "@sveltejs/kit";
import { superValidate } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters/zod4";
import { authRequest } from "#lib/server/auth-request";
import type { Actions, PageServerLoad } from "./$types";
import { resetPasswordFormSchema } from "./schema";

export const load = (async () => {
  return {
    resetPasswordForm: await superValidate(zod(resetPasswordFormSchema))
  };
}) satisfies PageServerLoad;

export const actions: Actions = {
  reset: async (event) => {
    const form = await superValidate(event, zod(resetPasswordFormSchema));
    if (!form.valid) return fail(400, { form });

    const result = await authRequest(
      event,
      "/reset-password",
      { newPassword: form.data["new-password"], token: form.data.token },
      "Could not reset your password. Please try again."
    );
    if (result.error) return fail(result.status, { form, error: result.error });

    redirect(303, "/login");
  }
};
