import { defaultPermissions } from "$api/utils";
import type { Actions } from "@sveltejs/kit";
import { error, fail, redirect } from "@sveltejs/kit";
import { eq } from "drizzle-orm";
import { superValidate } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters/zod4";
import { db } from "#db";
import { auth } from "#lib/server/auth";
import { apikey } from "#lib/shared/db/schema";
import type { PageServerLoad } from "./$types";
import { keySchema } from "./schema";

const MAX_KEYS = 10;

export const load = (async ({ locals }) => {
  if (!locals.user) redirect(303, "/login");

  return { keyForm: await superValidate(zod(keySchema)) };
}) satisfies PageServerLoad;

export const actions: Actions = {
  createKey: async (event) => {
    const { locals } = event;
    if (!locals.user) error(401, "Unauthorized");
    const userId = locals.user.id;
    const form = await superValidate(event, zod(keySchema));
    if (!form.valid) return fail(400, { form });

    const account = await db.query.user.findFirst({
      where: (user, { eq }) => eq(user.id, userId),
      columns: { emailVerified: true }
    });
    if (!account?.emailVerified) {
      return fail(403, { form, error: "Verify your email address before you create an API key." });
    }

    if ((await db.$count(apikey, eq(apikey.referenceId, userId))) >= MAX_KEYS) {
      return fail(400, { form, error: `You can have ${MAX_KEYS} API keys. Delete one you no longer use first.` });
    }

    const createdKey = await auth.api.createApiKey({
      body: {
        userId,
        name: form.data.name,
        // 300 requests per 5 minutes. The plugin's own rate limiter only resets after 5 minutes without any request.
        rateLimitEnabled: false,
        remaining: 300,
        refillAmount: 300,
        refillInterval: 5 * 60 * 1000,
        permissions: defaultPermissions
      }
    });

    return { form, createdKey };
  }
};
