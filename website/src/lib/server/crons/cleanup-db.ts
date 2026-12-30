import { lt } from "drizzle-orm";
import { db } from "#db";
import {
  apikey,
  oauthAccessToken,
  oauthClientAssertion,
  oauthRefreshToken,
  session,
  verification,
  verificationCodes
} from "#lib/shared/db/schema";

const HOUR = 60 * 60 * 1000;

// Deletes the expired rows of every table with an expiry column, except the signing keys in jwks.
async function cleanupDb() {
  const now = new Date();
  try {
    await Promise.all([
      db.delete(session).where(lt(session.expiresAt, now)),
      db.delete(verificationCodes).where(lt(verificationCodes.expiration, now)),
      db.delete(verification).where(lt(verification.expiresAt, now)),
      db.delete(oauthAccessToken).where(lt(oauthAccessToken.expiresAt, now)),
      // Revoked tokens stay until they expire: reuse of one is how the provider notices a stolen token.
      db.delete(oauthRefreshToken).where(lt(oauthRefreshToken.expiresAt, now)),
      db.delete(oauthClientAssertion).where(lt(oauthClientAssertion.expiresAt, now)),
      db.delete(apikey).where(lt(apikey.expiresAt, now))
    ]);
  } catch (error) {
    console.error("[Cleanup] Error during database cleanup:", error);
  }
}

/** Runs now and then again one hour after each run ends, so two runs never overlap. */
export async function startCleanup() {
  await cleanupDb();
  setTimeout(startCleanup, HOUR).unref();
}
