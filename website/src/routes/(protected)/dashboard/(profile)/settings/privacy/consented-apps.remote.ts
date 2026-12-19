import { command, getRequestEvent, query } from "$app/server";
import { error } from "@sveltejs/kit";
import { z } from "zod/v4-mini";
import { db } from "#db";
import { auth } from "#lib/server/auth";
import { revokeTokensWithoutConsent } from "#lib/server/oauth-revoke";
import type { MCIDOAuthClient } from "#lib/types/oauth";

export const getConsentedApps = query(async () => {
  const { request } = getRequestEvent();

  try {
    const consents = await auth.api.getOAuthConsents({
      // This endpoint requires session cookies.
      headers: request.headers
    });

    // We need to fetch app details for each consented app
    const apps = await Promise.all(
      consents.map(async (consent) => {
        const appDetails = await auth.api.getOAuthClientPublic({
          query: {
            client_id: consent.clientId // required
          },
          // This endpoint requires session cookies.
          headers: request.headers
        });
        const storedClient = await db.query.oauthClient.findFirst({
          where: (client, { eq }) => eq(client.clientId, consent.clientId),
          columns: { metadata: true }
        });
        return {
          consent,
          publicApp: {
            ...appDetails,
            ...((storedClient?.metadata ?? {}) as Partial<MCIDOAuthClient>)
          }
        };
      })
    );

    if (!apps || !Array.isArray(apps)) {
      error(404, "No consented apps found");
    }

    return apps;
  } catch (err) {
    console.error("Error retrieving consented apps", err);
    error(500, "Failed to retrieve consented apps");
  }
});

export const deleteConsent = command(z.string(), async (consentId) => {
  const { request, locals } = getRequestEvent();
  if (!locals.user) error(401, "Unauthorized");
  const userId = locals.user.id;
  try {
    const consent = await db.query.oauthConsent.findFirst({
      where: (c, { and, eq }) => and(eq(c.id, consentId), eq(c.userId, userId)),
      columns: { clientId: true }
    });

    await auth.api.deleteOAuthConsent({
      body: {
        id: consentId // required
      },
      // This endpoint requires session cookies.
      headers: request.headers
    });

    // Deleting the consent alone leaves the app's refresh tokens working.
    if (consent?.clientId) await revokeTokensWithoutConsent(consent.clientId);

    await getConsentedApps().refresh();

    return { success: true, message: "Consent deleted successfully" };
  } catch (err) {
    console.error("Error deleting consent", err);
    error(500, "Failed to delete consent");
  }
});
