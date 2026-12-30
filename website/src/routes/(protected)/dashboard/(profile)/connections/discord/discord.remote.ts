import { command, getRequestEvent } from "$app/server";
import { error } from "@sveltejs/kit";
import { and, eq } from "drizzle-orm";
import { db } from "#db";
import { account } from "#lib/shared/db/schema";

// Better Auth's own unlink refuses sessions older than 24 hours, and refreshing a session does not reset its age.
export const unlinkDiscord = command(async () => {
  const { locals } = getRequestEvent();
  if (!locals.user) error(401, "Unauthorized");

  await db.delete(account).where(and(eq(account.userId, locals.user.id), eq(account.providerId, "discord")));
});
