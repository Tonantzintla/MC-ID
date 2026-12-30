import { error, fail } from "@sveltejs/kit";
import { eq } from "drizzle-orm";
import { superValidate } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters/zod4";
import { db } from "#db";
import { withPrimaryAccount } from "#db/with-primary-account";
import { requireAdmin } from "#lib/server/require-admin";
import { apikey } from "#lib/shared/db/schema";
import type { Actions, PageServerLoad } from "./$types";
import { updateKeySchema } from "./schema";

const DEFAULT_LIMIT = { refillAmount: 300, refillInterval: 5 * 60 * 1000 };

export const load = (async ({ params, locals }) => {
  requireAdmin(locals);
  const apiKey = await db.query.apikey.findFirst({
    where: eq(apikey.id, params.apiKeyID),
    columns: { start: false, key: false },
    with: { user: withPrimaryAccount }
  });

  if (!apiKey) error(404, "API key not found");

  const { user, ...rest } = apiKey;

  return {
    // The key has no foreign key to its owner, so the owner can be gone.
    apiKey: { ...rest, minecraftAccount: user?.minecraftAccounts[0] ?? null },
    updateKeyForm: await superValidate(zod(updateKeySchema), {
      defaults: {
        enabled: apiKey.enabled ?? true,
        limited: apiKey.refillAmount !== null,
        refillInterval: apiKey.refillInterval ?? DEFAULT_LIMIT.refillInterval,
        refillAmount: apiKey.refillAmount ?? DEFAULT_LIMIT.refillAmount
      }
    })
  };
}) satisfies PageServerLoad;

export const actions: Actions = {
  updateKey: async (event) => {
    requireAdmin(event.locals);
    const form = await superValidate(event, zod(updateKeySchema));
    if (!form.valid) return fail(400, { form });

    const { enabled, limited, refillAmount, refillInterval } = form.data;
    const updated = await db
      .update(apikey)
      .set({
        enabled,
        rateLimitEnabled: false,
        remaining: limited ? refillAmount : null,
        refillAmount: limited ? refillAmount : null,
        refillInterval: limited ? refillInterval : null,
        updatedAt: new Date()
      })
      .where(eq(apikey.id, event.params.apiKeyID))
      .returning({ id: apikey.id });
    if (updated.length === 0) return fail(404, { form, error: "This API key no longer exists" });

    return { form };
  }
};
