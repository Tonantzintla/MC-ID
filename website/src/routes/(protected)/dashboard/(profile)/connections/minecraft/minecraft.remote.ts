import { router } from "$api/router";
import { MinecraftUUIDStrictSchema, VerificationCodeSchema } from "$api/schemas/common";
import { MCID_API_KEY } from "$app/env/private";
import { command, getRequestEvent, query } from "$app/server";
import { createRouterClient, ORPCError } from "@orpc/server";
import { error } from "@sveltejs/kit";
import { and, eq, sql } from "drizzle-orm";
import { HTTPError } from "ky";
import { z } from "zod";
import { db } from "#db";
import { minecraftKy } from "#lib/custom-ky";
import { auth } from "#lib/server/auth";
import { lockUsers, type Tx } from "#lib/server/lock-users";
import { minecraftAccount, user } from "#lib/shared/db/schema";
import { limitCalls } from "./rate-limit";
import { usernameSchema } from "./schema";

const api = createRouterClient(router, {
  context: { reqHeaders: new Headers({ "X-API-Key": MCID_API_KEY ?? "" }) }
});

export const minecraftAccounts = query(async () => {
  const { locals } = getRequestEvent();
  if (!locals.user) error(401, "Unauthorized");

  return db.query.minecraftAccount.findMany({
    where: eq(minecraftAccount.userId, locals.user.id),
    orderBy: (mc, { desc }) => [desc(mc.primary), desc(mc.createdAt)]
  });
});

/** Returns the player's UUID, which verifyCode needs next to the code. */
export const requestCode = command(usernameSchema, async (username) => {
  const { locals } = getRequestEvent();
  if (!locals.user) error(401, "Unauthorized");
  limitCalls(locals.user.id);

  const { id: uuid } = await minecraftKy(`minecraft/profile/lookup/name/${username}`)
    .json<{ id: string }>()
    .catch((err) => {
      if (err instanceof HTTPError && err.response.status === 404) {
        error(404, `There is no Minecraft player named ${username}. Check the spelling.`);
      }
      throw err;
    });

  const alreadyLinked = await db.$count(
    minecraftAccount,
    and(eq(minecraftAccount.uuid, uuid), eq(minecraftAccount.userId, locals.user.id))
  );
  if (alreadyLinked) error(409, `${username} is already linked to your MC-ID account.`);

  await api.codes.request({ uuid });
  return uuid;
});

export const verifyCode = command(
  z.object({ uuid: MinecraftUUIDStrictSchema, code: VerificationCodeSchema }),
  async (input) => {
    const { locals, request } = getRequestEvent();
    if (!locals.user) error(401, "Unauthorized");
    const userId = locals.user.id;
    limitCalls(userId);

    const { userId: uuid, username } = await api.codes.verify(input).catch((err) => {
      if (err instanceof ORPCError && err.code === "CODE_EXPIRED") {
        error(400, "That code is wrong or has expired. Check it, or get a new one.");
      }
      throw err;
    });

    const { transferred, isPrimary } = await db.transaction(async (tx) => {
      const owner = await tx.query.minecraftAccount.findFirst({
        where: eq(minecraftAccount.uuid, uuid),
        columns: { userId: true }
      });
      await lockUsers(tx, owner ? [userId, owner.userId] : [userId]);

      // Re-read under the lock: another request may have moved the account in between.
      const existing = await tx.query.minecraftAccount.findFirst({ where: eq(minecraftAccount.uuid, uuid) });
      if (existing?.userId === userId) return { transferred: false, isPrimary: false };
      if (existing && existing.userId !== owner?.userId) {
        error(409, `${username} was linked to someone else in the meantime. Get a new code and try again.`);
      }

      if (existing) {
        console.info(`Minecraft account ${uuid} moves from user ${existing.userId} to user ${userId}`);
        await tx.delete(minecraftAccount).where(eq(minecraftAccount.id, existing.id));
        if (existing.primary) await promoteNewestAccount(tx, existing.userId);
      }

      const primaryCount = await tx.$count(
        minecraftAccount,
        and(eq(minecraftAccount.userId, userId), eq(minecraftAccount.primary, true))
      );
      const isPrimary = primaryCount === 0;
      await tx.insert(minecraftAccount).values({ userId, uuid, username, primary: isPrimary });

      return { transferred: !!existing, isPrimary };
    });

    if (isPrimary) await auth.api.updateUser({ headers: request.headers, body: { name: username } });

    return { transferred };
  }
);

export const unlinkAccount = command(z.string(), async (uuid) => {
  const { locals } = getRequestEvent();
  if (!locals.user) error(401, "Unauthorized");
  const userId = locals.user.id;

  await db.transaction(async (tx) => {
    const account = await lockOwnAccount(tx, userId, uuid);
    if (account.primary) error(409, "Make another account primary before you unlink this one.");

    await tx.delete(minecraftAccount).where(eq(minecraftAccount.id, account.id));
  });

  void minecraftAccounts().refresh();
});

export const makePrimary = command(z.string(), async (uuid) => {
  const { locals, request } = getRequestEvent();
  if (!locals.user) error(401, "Unauthorized");
  const userId = locals.user.id;

  const { username } = await db.transaction(async (tx) => {
    const account = await lockOwnAccount(tx, userId, uuid);

    await tx
      .update(minecraftAccount)
      .set({ primary: sql`${minecraftAccount.uuid} = ${uuid}` })
      .where(eq(minecraftAccount.userId, userId));

    return account;
  });

  await auth.api.updateUser({ headers: request.headers, body: { name: username } });
});

async function lockOwnAccount(tx: Tx, userId: string, uuid: string) {
  await lockUsers(tx, [userId]);

  const account = await tx.query.minecraftAccount.findFirst({
    where: and(eq(minecraftAccount.uuid, uuid), eq(minecraftAccount.userId, userId))
  });
  if (!account) error(404, "This Minecraft account is no longer linked to you. Reload the page.");
  return account;
}

// The previous owner lost their primary account to a transfer: their newest remaining account takes its place.
async function promoteNewestAccount(tx: Tx, userId: string) {
  const next = await tx.query.minecraftAccount.findFirst({
    where: eq(minecraftAccount.userId, userId),
    orderBy: (mc, { desc }) => [desc(mc.createdAt)]
  });
  if (!next) return;

  await tx.update(minecraftAccount).set({ primary: true }).where(eq(minecraftAccount.id, next.id));
  await tx.update(user).set({ name: next.username }).where(eq(user.id, userId));
}
