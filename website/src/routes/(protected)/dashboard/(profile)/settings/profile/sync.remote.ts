import { command, getRequestEvent } from "$app/server";
import { error } from "@sveltejs/kit";
import { eq } from "drizzle-orm";
import { db } from "#db";
import { minecraftKy } from "#lib/custom-ky";
import { auth } from "#lib/server/auth";
import { minecraftAccount } from "#lib/shared/db/schema";

export const syncUser = command(async () => {
  const { request, locals } = getRequestEvent();
  if (!locals.user || !locals.primaryMcAccount) error(401, "Unauthorized");

  const { uuid } = locals.primaryMcAccount;
  // https://minecraft.wiki/w/Mojang_API#Query_player's_username
  const { name } = await minecraftKy(`minecraft/profile/lookup/${uuid}`).json<{ name: string }>();

  await db.update(minecraftAccount).set({ username: name }).where(eq(minecraftAccount.uuid, uuid));
  await auth.api.updateUser({ headers: request.headers, body: { name } });
});
