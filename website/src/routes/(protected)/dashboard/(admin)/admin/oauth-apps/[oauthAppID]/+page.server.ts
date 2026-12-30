import { error, fail } from "@sveltejs/kit";
import { eq, sql } from "drizzle-orm";
import { superValidate } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters/zod4";
import { db } from "#db";
import { withPrimaryAccount } from "#db/with-primary-account";
import { requireAdmin } from "#lib/server/require-admin";
import { oauthClient, oauthClientReport } from "#lib/shared/db/schema";
import type { Actions, PageServerLoad } from "./$types";
import { handleReportSchema, updateOauthAppSchema } from "./schema";

export const load = (async ({ params, locals }) => {
  requireAdmin(locals);
  const oauthApp = await db.query.oauthClient.findFirst({
    where: eq(oauthClient.clientId, params.oauthAppID),
    columns: { clientSecret: false, userId: false },
    with: {
      oauthClientReports: { with: { reporter: withPrimaryAccount, resolvedBy: withPrimaryAccount } },
      user: withPrimaryAccount
    }
  });

  if (!oauthApp) error(404, "OAuth app not found");

  const { user, ...rest } = oauthApp;
  const metadata = (oauthApp.metadata ?? {}) as Record<string, unknown>;

  return {
    oauthApp: { ...rest, minecraftAccount: user?.minecraftAccounts[0] ?? null },
    updateOauthAppForm: await superValidate(zod(updateOauthAppSchema), {
      defaults: {
        disabled: oauthApp.disabled ?? false,
        skipConsent: oauthApp.skipConsent ?? false,
        enableEndSession: oauthApp.enableEndSession ?? false,
        verified: metadata.verified === true
      }
    })
  };
}) satisfies PageServerLoad;

export const actions: Actions = {
  updateOauthApp: async (event) => {
    requireAdmin(event.locals);
    const form = await superValidate(event, zod(updateOauthAppSchema));
    if (!form.valid) return fail(400, { form });

    const { verified, ...settings } = form.data;
    const updated = await db
      .update(oauthClient)
      .set({
        ...settings,
        metadata: sql`coalesce(${oauthClient.metadata}, '{}'::jsonb) || ${JSON.stringify({ verified })}::jsonb`,
        updatedAt: new Date()
      })
      .where(eq(oauthClient.clientId, event.params.oauthAppID))
      .returning({ id: oauthClient.id });
    if (updated.length === 0) return fail(404, { form, error: "This OAuth app no longer exists" });

    return { form };
  },
  handleReport: async (event) => {
    const admin = requireAdmin(event.locals);
    const form = await superValidate(event, zod(handleReportSchema));
    if (!form.valid) return fail(400, { form });

    const { reportID, status, resolutionNote } = form.data;
    const closed = status === "resolved" || status === "dismissed";
    const updated = await db
      .update(oauthClientReport)
      .set({
        status,
        resolutionNote,
        resolvedAt: closed ? new Date() : null,
        resolvedById: closed ? admin.id : null
      })
      .where(eq(oauthClientReport.id, reportID))
      .returning({ id: oauthClientReport.id });
    if (updated.length === 0) return fail(404, { form, error: "This report no longer exists" });

    return { form };
  }
};
