import { fail, redirect, type Actions } from "@sveltejs/kit";
import { APIError } from "better-auth/api";
import { setError, superValidate } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters/zod4";
import { auth } from "#lib/server/auth";
import type { PageServerLoad } from "./$types";
import { accountDeletionSchema, profileUpdateSchema } from "./schema";

export const load = (async ({ locals }) => {
  return {
    profileUpdateForm: await superValidate(
      zod(profileUpdateSchema, {
        defaults: {
          email: locals.user?.email ?? ""
        }
      })
    ),
    accountDeletionForm: await superValidate(zod(accountDeletionSchema))
  };
}) satisfies PageServerLoad;

export const actions: Actions = {
  updateEmail: async ({ request }) => {
    const form = await superValidate(request, zod(profileUpdateSchema));
    if (!form.valid) {
      return fail(400, { form });
    }

    await auth.api.changeEmail({ body: { newEmail: form.data.email }, headers: request.headers });
    return { form };
  },
  deleteAccount: async ({ request }) => {
    const form = await superValidate(request, zod(accountDeletionSchema));
    if (!form.valid) {
      return fail(400, { form });
    }

    try {
      await auth.api.deleteUser({
        body: { password: form.data["current-password"] },
        headers: request.headers
      });
    } catch (err) {
      if (err instanceof APIError && err.body?.code === "INVALID_PASSWORD") {
        return setError(form, "current-password", "This is not your current password.");
      }
      throw err;
    }
    redirect(303, "/");
  }
};
