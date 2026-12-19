import { command, getRequestEvent, query } from "$app/server";
import { error, isHttpError } from "@sveltejs/kit";
import { and, eq, sql } from "drizzle-orm";
import { HTTPError } from "ky";
import { z } from "zod";
import { db } from "#db";
import { MCIDky, minecraftKy } from "#lib/customKy";
import { auth } from "#lib/server/auth";
import { lockUsers } from "#lib/server/lock-users";
import { minecraftAccount } from "#lib/shared/db/schema";
import { readErrorBody } from "#lib/utils";
import { username as usernameSchema } from "./schema";

const requestCodeSchema = z.object({
  username: usernameSchema
});

export const minecraftAccounts = query(async () => {
  const { locals } = getRequestEvent();
  if (!locals.user) error(401, "Unauthorized");

  try {
    const accounts = await db.query.minecraftAccount.findMany({
      where: eq(minecraftAccount.userId, locals.user.id),
      orderBy: (mc, { desc }) => [desc(mc.createdAt)]
    });

    return accounts;
  } catch (err) {
    console.error("Error fetching Minecraft accounts:", err);
    error(500, "Internal server error while fetching Minecraft accounts");
  }
});

export const requestCode = command(requestCodeSchema, async ({ username }) => {
  const { locals } = getRequestEvent();
  if (!locals.user) error(401, "Unauthorized");
  try {
    const userData = await minecraftKy(`minecraft/profile/lookup/name/${username}`).json<{
      // https://minecraft.wiki/w/Mojang_API#Query_player's_UUID
      id: string; // UUID of the player
      name: string; // Name of the player, case sensitive.
      legacy?: boolean; // Included in response if the account has not migrated to Mojang account.
      demo?: boolean; // Included in response if the account does not own the game.
    }>();

    const hasAccount = await db
      .$count(
        minecraftAccount,
        and(eq(minecraftAccount.uuid, userData.id), eq(minecraftAccount.userId, locals.user.id))
      )
      .then((count) => count > 0);

    if (hasAccount) {
      console.info(`An account with the username ${username} is already linked.`);
      return {
        success: false,
        message: `An account with the username ${username} is already linked.`,
        status: 400
      };
    }

    const response = await MCIDky.post("v1/codes/request", {
      body: JSON.stringify({
        uuid: userData.id
      })
    });

    if (!response.ok) {
      const errorData = await readErrorBody(response);
      console.error(`Failed to request code for username ${username}:`, errorData);
      error(400, `Failed to request code for username ${username}`);
    }

    return {
      success: true,
      message: `Code requested successfully for username ${username}`
    };
  } catch (err) {
    if (err instanceof HTTPError) {
      const errorData = err.data;

      if (err.response.status === 404) {
        console.error(`Couldn't find any player with name ${username}`, errorData);
        error(404, `Couldn't find any player with the name ${username}`);
      }
      console.error(`HTTP error requesting code for username ${username}:`, {
        status: err.response.status,
        errorData
      });
      error(400, `Something went wrong while requesting code for the username ${username}`);
    }
    console.error(`Error requesting code for username ${username}:`, err);
    error(500, `Internal server error while requesting code for the username ${username}`);
  }
});

export const unlinkAccount = command(z.object({ uuid: z.string() }), async ({ uuid }) => {
  const { locals } = getRequestEvent();
  if (!locals.user) error(401, "Unauthorized");

  try {
    const userId = locals.user.id;
    const result = await db.transaction(async (tx) => {
      await lockUsers(tx, [userId]);

      // Check if the account exists and is primary
      const account = await tx.query.minecraftAccount.findFirst({
        where: and(eq(minecraftAccount.uuid, uuid), eq(minecraftAccount.userId, userId))
      });

      if (!account) {
        error(404, "Minecraft account not found or does not belong to the user");
      }

      if (account.primary) {
        return {
          success: false,
          message: "Cannot delete primary Minecraft account. Please set another account as primary first.",
          status: 400
        };
      }

      await tx.delete(minecraftAccount).where(eq(minecraftAccount.id, account.id));
      return null;
    });
    if (result) return result;

    minecraftAccounts().refresh();

    return {
      success: true,
      message: "Minecraft account unlinked successfully"
    };
  } catch (err) {
    if (isHttpError(err)) throw err;
    console.error("Error unlinking Minecraft account:", err);
    error(500, "Internal server error while unlinking Minecraft account");
  }
});

export const makePrimary = command(z.object({ uuid: z.string() }), async ({ uuid }) => {
  const { locals, request } = getRequestEvent();
  if (!locals.user) error(401, "Unauthorized");

  try {
    const userId = locals.user.id;
    const account = await db.transaction(async (tx) => {
      await lockUsers(tx, [userId]);

      const account = await tx.query.minecraftAccount.findFirst({
        where: and(eq(minecraftAccount.uuid, uuid), eq(minecraftAccount.userId, userId))
      });

      if (!account) {
        error(404, "Minecraft account not found or does not belong to the user");
      }

      await tx
        .update(minecraftAccount)
        .set({
          // Set to TRUE if uuid matches, otherwise set to FALSE
          primary: sql`${minecraftAccount.uuid} = ${uuid}`
        })
        .where(eq(minecraftAccount.userId, userId));

      return account;
    });

    await auth.api.updateUser({
      headers: request.headers,
      body: {
        name: account.username
      }
    });

    minecraftAccounts().refresh();

    return {
      success: true,
      message: "Minecraft account set as primary successfully"
    };
  } catch (err) {
    if (isHttpError(err)) throw err;
    console.error("Error setting Minecraft account as primary:", err);
    error(500, "Internal server error while setting Minecraft account as primary");
  }
});
