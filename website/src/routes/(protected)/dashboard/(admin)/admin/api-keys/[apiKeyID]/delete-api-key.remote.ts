import { command, getRequestEvent } from "$app/server";
import { error } from "@sveltejs/kit";
import { eq } from "drizzle-orm";
import { z } from "zod/v4-mini";
import { db } from "#db";
import { requireAdmin } from "#lib/server/require-admin";
import { apikey } from "#lib/shared/db/schema";

export const deleteApiKey = command(z.string(), async (id) => {
  requireAdmin(getRequestEvent().locals);
  const deleted = await db.delete(apikey).where(eq(apikey.id, id)).returning({ id: apikey.id });
  if (deleted.length === 0) error(404, "This API key no longer exists");
});
