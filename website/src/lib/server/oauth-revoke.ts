import { and, eq, isNotNull, notExists } from "drizzle-orm";
import { db } from "#db";
import { oauthAccessToken, oauthClient, oauthConsent, oauthRefreshToken } from "#lib/shared/db/schema";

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

  const noConsent = (table: typeof oauthRefreshToken | typeof oauthAccessToken) =>
    notExists(
      db
        .select({ id: oauthConsent.id })
        .from(oauthConsent)
        .where(and(eq(oauthConsent.clientId, clientId), eq(oauthConsent.userId, table.userId)))
    );

  // Refresh rows first: their access tokens go with them (refresh_id cascades).
  await db
    .delete(oauthRefreshToken)
    .where(
      and(eq(oauthRefreshToken.clientId, clientId), isNotNull(oauthRefreshToken.userId), noConsent(oauthRefreshToken))
    );
  await db
    .delete(oauthAccessToken)
    .where(
      and(eq(oauthAccessToken.clientId, clientId), isNotNull(oauthAccessToken.userId), noConsent(oauthAccessToken))
    );
}

// client_id from the token request body, or from HTTP Basic client authentication.
export function tokenRequestClientId(body: unknown, headers: Headers | undefined) {
  const { client_id: fromBody, client_assertion: assertion } = (body ?? {}) as Record<string, unknown>;
  if (typeof fromBody === "string" && fromBody) return fromBody;

  // private_key_jwt: the client is the assertion's subject. Read unverified: the cleanup only removes
  // tokens nobody consents to, so a forged value can't remove anything that should stay.
  if (typeof assertion === "string") {
    try {
      const sub = JSON.parse(Buffer.from(assertion.split(".")[1] ?? "", "base64url").toString("utf8"))?.sub;
      if (typeof sub === "string" && sub) return sub;
    } catch {
      // not a JWT: fall through to Basic auth
    }
  }

  const authorization = headers?.get("authorization");
  if (!authorization?.toLowerCase().startsWith("basic ")) return null;
  const decoded = Buffer.from(authorization.slice(6).trim(), "base64").toString("utf8");
  const separator = decoded.indexOf(":");
  if (separator <= 0) return null;
  try {
    return decodeURIComponent(decoded.slice(0, separator));
  } catch {
    return decoded.slice(0, separator);
  }
}
