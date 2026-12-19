import { createHash } from "node:crypto";
import { base } from "$api/base";
import { authMiddleware } from "$api/middlewares/auth";
import { MinecraftUUIDStrictSchema } from "$api/schemas";
import { generateSixDigitCode, logger } from "$api/utils";
import { appLabel, SITE_APP_LABEL } from "$api/utils/app-label";
import { MCID_API_KEY } from "$app/env/private";
import { resolve } from "$app/paths";
import { ORPCError } from "@orpc/server";
import { and, desc, eq, gte, isNull } from "drizzle-orm";
import { z } from "zod";
import type { DB } from "#db";
import { apikey, verificationCodes } from "#lib/shared/db/schema";

let siteKeyId: Promise<string | null> | undefined;
// The id of MC-ID's own key (MCID_API_KEY, used by the dashboard to link accounts), so its label can't be faked.
// better-auth stores keys as unpadded base64url SHA-256.
function getSiteKeyId(db: DB) {
  if (!MCID_API_KEY) return Promise.resolve(null);
  siteKeyId ??= db.query.apikey
    .findFirst({
      where: eq(apikey.key, createHash("sha256").update(MCID_API_KEY).digest("base64url")),
      columns: { id: true }
    })
    .then((row) => row?.id ?? null)
    .catch((err) => {
      siteKeyId = undefined;
      throw err;
    });
  return siteKeyId;
}

const PluginCodeParams = z
  .object({
    userId: MinecraftUUIDStrictSchema
  })
  .meta({
    title: "Plugin Code Path Parameters",
    description: "Path parameters for plugin code retrieval",
    examples: [{ userId: "069a79f444e94726a5befca90e38aaf5" }]
  });

const PluginCodeOutput = z
  .object({
    codes: z
      .array(
        z.object({
          app: z.string().describe("Name of the app the code is for, as the player should see it"),
          code: z.string().describe("6-digit verification code (e.g., '123456'). The plugin shows it as '123 456'.")
        })
      )
      .min(1)
      .describe("One code per app with an active request for this player, newest request first")
  })
  .meta({
    title: "Plugin Code Output",
    description: "Response schema for plugin code retrieval",
    examples: [{ codes: [{ app: "ShopApp", code: "123456" }] }]
  });

const description = `
Retrieve the active verification codes for a Minecraft player to display in-game: one per app, labelled with the app's name.
Each app gets its own code, so a code typed into one app can't be used for another.

Authorization:
- API key must have the \`read\` permission for the \`plugin\` scope.

Usage Example:
When a player joins the server, the plugin calls this endpoint to check if they have an active verification code to display.

> [!warning] This internal endpoint is intended for the Minecraft server plugin only.  
> If you're not self-hosting MC-ID, you have no use for this endpoint.
  `;

export const getCode = base
  .use(authMiddleware({ plugin: ["read"] }))
  .errors({
    NOT_FOUND: { status: 404, error: "Not Found" },
    INTERNAL_ERROR: { status: 500, error: "Internal Server Error" }
  })
  .route({
    description,
    method: "GET",
    path: "/plugin/code/{userId}",
    summary: "Retrieve authentication code for Minecraft player",
    tags: ["Plugin"],
    successDescription: "Returns the latest active verification code",
    operationId: "getPluginCode"
  })
  .input(PluginCodeParams)
  .output(PluginCodeOutput)
  .handler(async ({ input, errors, context }) => {
    const startTime = Date.now();
    const { db } = context;
    const resolved = resolve("/api/[...rest]", { rest: `v1/plugin/code/${input.userId}` });

    try {
      logger.apiRequest(`/plugin/code/${input.userId}`, "GET", { userId: input.userId });

      // Check if user exists
      const user = await db.query.mcuser.findFirst({
        where: (u) => eq(u.id, input.userId)
      });

      if (!user) {
        logger.info("Plugin code request for non-existent user", { userId: input.userId });
        throw errors.NOT_FOUND();
      }

      // Find active verification codes, newest first
      const codeRecords = await db.query.verificationCodes.findMany({
        where: (vc) => and(eq(vc.mcuserId, user.id), gte(vc.expiration, new Date())),
        with: {
          apiKey: {
            columns: {
              name: true
            }
          }
        },
        orderBy: (vc) => [desc(vc.createdAt)]
      });

      const duration = Date.now() - startTime;

      if (codeRecords.length > 0) {
        const siteKeyId = await getSiteKeyId(db);
        let generated = 0;
        const codes: { app: string; code: string }[] = [];

        for (const record of codeRecords) {
          let code = record.code;
          // A null code is a new request: it gets a fresh code of its own, never another app's or a replaced one.
          if (!code) {
            const fresh = await generateSixDigitCode();
            // Only fill a still-empty row, so a concurrent call can't swap a code the player was already shown.
            const [updated] = await db
              .update(verificationCodes)
              .set({ code: fresh })
              .where(and(eq(verificationCodes.id, record.id), isNull(verificationCodes.code)))
              .returning({ code: verificationCodes.code });
            if (updated?.code) {
              code = updated.code;
              generated++;
            } else {
              const current = await db.query.verificationCodes.findFirst({
                where: (vc) => eq(vc.id, record.id),
                columns: { code: true }
              });
              code = current?.code ?? null;
            }
          }
          // The row was replaced or verified in the meantime: there is nothing to show for that app.
          if (!code) continue;

          codes.push({
            app: record.appApiKeyId === siteKeyId ? SITE_APP_LABEL : appLabel(record.apiKey?.name),
            code
          });
        }

        if (codes.length === 0) {
          logger.info("Plugin code request - codes changed while reading", { userId: input.userId });
          throw errors.NOT_FOUND();
        }

        if (generated > 0) logger.info("Generated new codes for pending requests", { userId: input.userId, generated });

        logger.apiResponse(resolved, "GET", 200, duration, {
          userId: input.userId,
          hasCode: true,
          apps: codes.map((c) => c.app),
          generated
        });

        return {
          codes
        };
      } else {
        logger.info("Plugin code request - no active code found", { userId: input.userId });
        throw errors.NOT_FOUND();
      }
    } catch (err) {
      const duration = Date.now() - startTime;
      logger.apiError(resolved, "GET", err, {
        userId: input.userId,
        duration
      });

      if (err instanceof ORPCError) {
        throw err;
      }

      throw errors.INTERNAL_ERROR({
        message: "Plugin code retrieval failed",
        cause: err
      });
    }
  });
