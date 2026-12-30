import { command, getRequestEvent, query } from "$app/server";
import { error } from "@sveltejs/kit";
import { z } from "zod";
import { db } from "#db";
import { auth } from "#lib/server/auth";
import { revokeTokensWithoutConsent } from "#lib/server/oauth-revoke";
import type { MCIDOAuthClient } from "#lib/types/oauth";

export const getConsentedApps = query(async () => {
  const { user } = getRequestEvent().locals;
  if (!user) error(401, "Unauthorized");

  const consents = await db.query.oauthConsent.findMany({
    where: (consent, { eq }) => eq(consent.userId, user.id),
    columns: { id: true, scopes: true, createdAt: true },
    with: {
      oauthClient: {
        columns: { clientId: true, name: true, uri: true, icon: true, tos: true, policy: true, metadata: true }
      }
    }
  });

  return consents.map(({ oauthClient: { metadata, ...client }, ...consent }) => ({
    ...consent,
    app: { ...client, description: (metadata as Pick<MCIDOAuthClient, "description"> | null)?.description }
  }));
});

export const deleteConsent = command(z.string(), async (consentId) => {
  const { request, locals } = getRequestEvent();
  const { user } = locals;
  if (!user) error(401, "Unauthorized");

  const consent = await db.query.oauthConsent.findFirst({
    where: (c, { and, eq }) => and(eq(c.id, consentId), eq(c.userId, user.id)),
    columns: { clientId: true }
  });
  if (!consent) error(404, "This app no longer has access to your account.");

  await auth.api.deleteOAuthConsent({ body: { id: consentId }, headers: request.headers });

  // Deleting the consent alone leaves the app's refresh tokens working.
  await revokeTokensWithoutConsent(consent.clientId);

  await getConsentedApps().refresh();
});
