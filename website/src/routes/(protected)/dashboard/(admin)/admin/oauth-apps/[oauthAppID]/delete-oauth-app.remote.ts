import { command, getRequestEvent } from "$app/server";
import { error } from "@sveltejs/kit";
import { eq } from "drizzle-orm";
import { z } from "zod/v4-mini";
import { db } from "#db";
import { requireAdmin } from "#lib/server/require-admin";
import { oauthClient } from "#lib/shared/db/schema";

export const deleteOauthApp = command(z.string(), async (clientId) => {
  requireAdmin(getRequestEvent().locals);
  const deleted = await db
    .delete(oauthClient)
    .where(eq(oauthClient.clientId, clientId))
    .returning({ id: oauthClient.id });
  if (deleted.length === 0) error(404, "This OAuth app no longer exists");
});
