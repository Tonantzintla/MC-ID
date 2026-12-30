import { error, fail } from "@sveltejs/kit";
import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { superValidate } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters/zod4";
import { db } from "#db";
import { auth } from "#lib/server/auth";
import { requireAdmin } from "#lib/server/require-admin";
import { oauthAccessToken, oauthRefreshToken } from "#lib/shared/db/schema";
import type { Actions, PageServerLoad } from "./$types";
import { banFormSchema, banSeconds } from "./schema";

export const load = (async ({ request, params }) => {
  const userDetails = await auth.api
    .getUser({ headers: request.headers, query: { id: params.userID } })
    .catch((err) => {
      if (err instanceof APIError && err.statusCode === 404) error(404, "User not found");
      throw err;
    });

  return {
    userDetails,
    banForm: await superValidate(zod(banFormSchema))
  };
}) satisfies PageServerLoad;

export const actions: Actions = {
  banUser: async (event) => {
    requireAdmin(event.locals);
    const { userID } = event.params;
    const form = await superValidate(event, zod(banFormSchema));
    if (!form.valid) return fail(400, { form });

    try {
      await auth.api.banUser({
        headers: event.request.headers,
        body: {
          userId: userID,
          banReason: form.data.reason || undefined,
          banExpiresIn: banSeconds(form.data.expiresAt)
        }
      });
    } catch (err) {
      if (err instanceof APIError && err.statusCode < 500) return fail(err.statusCode, { form, error: err.message });
      throw err;
    }

    // Better Auth ends the sessions, but tokens with offline_access outlive them.
    await db.delete(oauthRefreshToken).where(eq(oauthRefreshToken.userId, userID));
    await db.delete(oauthAccessToken).where(eq(oauthAccessToken.userId, userID));

    return { form };
  }
};
