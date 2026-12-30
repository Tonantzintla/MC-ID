import { and, eq, isNotNull, notExists, type SQL } from "drizzle-orm";
import { db } from "#db";
import { oauthAccessToken, oauthClient, oauthConsent, oauthRefreshToken } from "#lib/shared/db/schema";

type TokenTable = typeof oauthRefreshToken | typeof oauthAccessToken;

async function deleteTokens(where: (table: TokenTable) => SQL | undefined) {
  // Refresh rows first: their access tokens go with them (refresh_id cascades).
  await db.delete(oauthRefreshToken).where(where(oauthRefreshToken));
  await db.delete(oauthAccessToken).where(where(oauthAccessToken));
}

export const revokeUserTokens = (userId: string) => deleteTokens((table) => eq(table.userId, userId));

// Deletes this client's tokens for every user who no longer consents to it (Deauthorize, report).
// Run after deleting a consent and after every token response: a refresh already in flight during
// Deauthorize can create a new token after the first delete, and its own token response then removes it.
export async function revokeTokensWithoutConsent(clientId: string) {
  const client = await db.query.oauthClient.findFirst({
    where: eq(oauthClient.clientId, clientId),
    columns: { skipConsent: true }
  });
  // Clients that skip consent never have a consent row, and users can't deauthorize them.
  if (!client || client.skipConsent) return;

  await deleteTokens((table) =>
    and(
      eq(table.clientId, clientId),
      isNotNull(table.userId),
      notExists(
        db
          .select({ id: oauthConsent.id })
          .from(oauthConsent)
          .where(and(eq(oauthConsent.clientId, clientId), eq(oauthConsent.userId, table.userId)))
      )
    )
  );
}
