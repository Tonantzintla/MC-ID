import type { Actions } from "@sveltejs/kit";
import { fail } from "@sveltejs/kit";
import { superValidate } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters/zod4";
import { authRequest } from "#lib/server/auth-request";
import type { PageServerLoad } from "./$types";
import { passwordUpdateSchema } from "./schema";

export const load = (async () => {
  return {
    passwordUpdateForm: await superValidate(zod(passwordUpdateSchema))
  };
}) satisfies PageServerLoad;

export const actions: Actions = {
  updatePassword: async (event) => {
    const form = await superValidate(event, zod(passwordUpdateSchema));
    if (!form.valid) return fail(400, { form });

    const result = await authRequest(
      event,
      "/change-password",
      {
        currentPassword: form.data["current-password"],
        newPassword: form.data["new-password"],
        revokeOtherSessions: true
      },
      "Could not update your password. Please try again."
    );
    if (result.error) return fail(result.status, { form, error: result.error });

    return { form };
  }
};
