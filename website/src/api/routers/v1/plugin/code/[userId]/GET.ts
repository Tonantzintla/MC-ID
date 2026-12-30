import { base } from "$api/base";
import { authMiddleware } from "$api/middlewares/auth";
import { MinecraftUUIDStrictSchema } from "$api/schemas";
import { generateSixDigitCode, hashApiKey, MAX_CODE_ATTEMPTS } from "$api/utils";
import { appLabel, SITE_APP_LABEL } from "$api/utils/app-label";
import { MCID_API_KEY } from "$app/env/private";
import { and, desc, eq, gte, isNull, lt } from "drizzle-orm";
import { z } from "zod";
import { db } from "#db";
import { verificationCodes } from "#lib/shared/db/schema";

// MC-ID's own key (used by the dashboard to link accounts) is matched by hash, so its label can't be faked.
const siteKeyHash = MCID_API_KEY && hashApiKey(MCID_API_KEY);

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
    NOT_FOUND: { status: 404, message: "Not Found" }
  })
  .route({
    description,
    method: "GET",
    path: "/plugin/code/{userId}",
    summary: "Retrieve authentication code for Minecraft player",
    tags: ["Plugin"],
    successDescription: "Returns one active code per app",
    operationId: "getPluginCode"
  })
  .input(PluginCodeParams)
  .output(PluginCodeOutput)
  .handler(async ({ input, errors }) => {
    const codeRecords = await db.query.verificationCodes.findMany({
      where: (vc) =>
        and(eq(vc.mcuserId, input.userId), gte(vc.expiration, new Date()), lt(vc.attempts, MAX_CODE_ATTEMPTS)),
      with: {
        apiKey: {
          columns: {
            name: true,
            key: true
          }
        }
      },
      orderBy: (vc) => [desc(vc.expiration)]
    });

    const codes: { app: string; code: string }[] = [];

    for (const record of codeRecords) {
      let code = record.code;
      // A null code is a new request: it gets a fresh code of its own, never another app's or a replaced one.
      if (!code) {
        // Only fill a still-empty row, so a concurrent call can't swap a code the player was already shown.
        const [updated] = await db
          .update(verificationCodes)
          .set({ code: generateSixDigitCode() })
          .where(and(eq(verificationCodes.id, record.id), isNull(verificationCodes.code)))
          .returning({ code: verificationCodes.code });
        const current =
          updated ??
          (await db.query.verificationCodes.findFirst({
            where: (vc) => eq(vc.id, record.id),
            columns: { code: true }
          }));
        code = current?.code ?? null;
      }
      // The row was replaced or verified in the meantime: there is nothing to show for that app.
      if (!code) continue;

      codes.push({
        app: record.apiKey.key === siteKeyHash ? SITE_APP_LABEL : appLabel(record.apiKey.name),
        code
      });
    }

    if (codes.length === 0) throw errors.NOT_FOUND();

    return { codes };
  });
