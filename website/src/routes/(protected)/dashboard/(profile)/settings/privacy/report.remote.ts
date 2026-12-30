import { command, getRequestEvent } from "$app/server";
import { error } from "@sveltejs/kit";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "#db";
import { REPORT_REASONS } from "#lib/constants/report-status";
import { oauthClientReport, oauthConsent } from "#lib/shared/db/schema";
import { deleteConsent } from "./consented-apps.remote";

const reportSchema = z.object({
  consentId: z.string(),
  reason: z.enum(REPORT_REASONS),
  description: z.string().max(1000).optional()
});

export const submitReport = command(reportSchema, async ({ consentId, reason, description }) => {
  const { user } = getRequestEvent().locals;
  if (!user) error(401, "Unauthorized");

  await db.transaction(async (tx) => {
    // The row lock makes two reports sent at once wait for each other, so the second one sees the first.
    const [consent] = await tx
      .select({ clientId: oauthConsent.clientId })
      .from(oauthConsent)
      .where(and(eq(oauthConsent.id, consentId), eq(oauthConsent.userId, user.id)))
      .for("update");
    if (!consent) error(404, "This app no longer has access to your account.");

    const openReport = await tx.query.oauthClientReport.findFirst({
      where: (report, { and, eq, inArray }) =>
        and(
          eq(report.reporterId, user.id),
          eq(report.clientId, consent.clientId),
          inArray(report.status, ["pending", "under_review"])
        ),
      columns: { id: true }
    });
    if (openReport) error(409, "You already reported this app. Use Deauthorize to remove its access.");

    await tx.insert(oauthClientReport).values({
      reporterId: user.id,
      clientId: consent.clientId,
      reason,
      description: description || null
    });
  });

  const revoked = await deleteConsent(consentId).then(
    () => true,
    (err) => {
      console.error("Report saved, but the app's access was not removed", err);
      return false;
    }
  );
  return { revoked };
});
