import type { Actions } from "@sveltejs/kit";
import { fail } from "@sveltejs/kit";
import { and, eq } from "drizzle-orm";
import { HTTPError } from "ky";
import { superValidate } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters/zod4";
import { db } from "#db";
import { MCIDky, minecraftKy } from "#lib/customKy";
import { auth } from "#lib/server/auth";
import { lockUsers, type Tx } from "#lib/server/lock-users";
import { minecraftAccount, user } from "#lib/shared/db/schema";
import { readErrorBody } from "#lib/utils";
import type { PageServerLoad } from "./$types";
import { verifyCodeFormSchema } from "./schema";

export const load = (async () => {
  return {
    verifyCodeForm: await superValidate(zod(verifyCodeFormSchema))
  };
}) satisfies PageServerLoad;

export const actions: Actions = {
  verifyCode: async (event) => {
    const { locals, request } = event;
    const form = await superValidate(event, zod(verifyCodeFormSchema));
    if (!form.valid) {
      console.error("Form invalid:", form.errors);
      return fail(400, {
        form
      });
    }

    const { code, username } = form.data;

    try {
      const userData = await minecraftKy(`minecraft/profile/lookup/name/${username}`).json<{
        // https://minecraft.wiki/w/Mojang_API#Query_player's_UUID
        id: string; // UUID of the player
        name: string; // Name of the player, case sensitive.
        legacy?: boolean; // Included in response if the account has not migrated to Mojang account.
        demo?: boolean; // Included in response if the account does not own the game.
      }>();

      const response = await MCIDky.post("v1/codes/verify", {
        body: JSON.stringify({
          uuid: userData.id,
          code
        })
      });

      if (!response.ok) {
        const errorData = await readErrorBody(response);
        console.error(`Failed to verify code for username ${username}:`, errorData);

        return fail(400, {
          form,
          error: `Failed to verify code for username ${username}`
        });
      }

      const userId = locals.user!.id;
      const result = await db.transaction(async (tx) => {
        const owner = await tx.query.minecraftAccount.findFirst({
          where: eq(minecraftAccount.uuid, userData.id),
          columns: { userId: true }
        });
        await lockUsers(tx, owner ? [userId, owner.userId] : [userId]);

        // Re-read under the lock: another request may have moved the account in between.
        const existingAccount = await tx.query.minecraftAccount.findFirst({
          where: eq(minecraftAccount.uuid, userData.id)
        });
        if (existingAccount && existingAccount.userId !== userId && existingAccount.userId !== owner?.userId) {
          return { status: "changed" as const };
        }
        if (existingAccount?.userId === userId) return { status: "linked" as const };

        if (existingAccount) {
          console.info(`An account with the username ${username} is already linked.`);
          // Remove the existing account to transfer it
          await tx.delete(minecraftAccount).where(eq(minecraftAccount.uuid, userData.id));
          if (existingAccount.primary) await promoteNewestAccount(tx, existingAccount.userId);
        }

        const isPrimary = await saveMinecraftAccount(tx, userId, userData.id, userData.name);
        return { status: "saved" as const, transferred: !!existingAccount, isPrimary };
      });

      if (result.status === "changed") {
        return fail(409, { form, error: `The Minecraft account ${username} changed owner while linking. Try again.` });
      }

      if (result.status === "linked") {
        console.info(`User ${userId} already has the Minecraft account ${username} linked.`);
        return {
          success: true,
          message: `The Minecraft account ${username} is already linked to your profile.`,
          form
        };
      }

      if (result.isPrimary) {
        await auth.api.updateUser({ headers: request.headers, body: { name: userData.name } });
      }

      return {
        success: true,
        message: result.transferred
          ? "This account was already linked. We have automatically transferred it to this MC-ID account."
          : undefined,
        form
      };
    } catch (err) {
      if (err instanceof HTTPError) {
        const errorData = err.data;

        if (err.response.status === 404) {
          console.error(`Couldn't find any player with name ${username}`, errorData);
          return fail(404, {
            form,
            error: `Couldn't find any player with the name ${username}`
          });
        }
        console.error(`HTTP error requesting code for username ${username}:`, {
          status: err.response.status,
          errorData
        });
        return fail(400, {
          form,
          error: `Something went wrong while requesting code for the username ${username}`
        });
      }
      console.error(`Error requesting code for username ${username}:`, err);
      return fail(500, {
        form,
        error: `Internal server error while requesting code for the username ${username}`
      });
    }
  }
};

// Call with the user locked (lockUsers). Returns whether the new account became the primary one.
async function saveMinecraftAccount(tx: Tx, userId: string, uuid: string, username: string) {
  const hasPrimary = await tx.$count(
    minecraftAccount,
    and(eq(minecraftAccount.userId, userId), eq(minecraftAccount.primary, true))
  );

  await tx.insert(minecraftAccount).values({
    userId,
    uuid,
    username,
    primary: hasPrimary === 0
  });

  return hasPrimary === 0;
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
