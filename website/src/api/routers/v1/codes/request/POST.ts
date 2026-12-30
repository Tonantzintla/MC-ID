import { base } from "$api/base";
import { authMiddleware } from "$api/middlewares/auth";
import { MinecraftUUIDSchema } from "$api/schemas";
import { defaultPermissions, getUsernameFromUuid } from "$api/utils";
import { z } from "zod";
import { db } from "#db";
import { verificationCodes } from "#lib/shared/db/schema";

const RequestCodeInput = z
  .object({
    uuid: MinecraftUUIDSchema
  })
  .meta({
    title: "Request Code Input",
    description: "Request body for generating a new verification code",
    examples: [
      {
        uuid: "069a79f444e94726a5befca90e38aaf5"
      }
    ]
  });

const RequestCodeOutput = z
  .object({
    message: z.literal("Successfully generated the code.").describe("Success confirmation message"),
    userId: MinecraftUUIDSchema,
    expiresAt: z.iso.datetime().optional().describe("ISO 8601 timestamp when the code expires")
  })
  .meta({
    title: "Request Code Response",
    description: "Successful code generation response",
    examples: [
      {
        message: "Successfully generated the code.",
        userId: "069a79f444e94726a5befca90e38aaf5",
        expiresAt: "2025-10-02T12:05:00Z"
      }
    ]
  });

const description = `
Generate a new 6-digit verification code for a Minecraft player to authenticate with your application.

> [!note] Important Notes:  
> - Only one active code per app-user combination is allowed
> - Previous codes are automatically replaced
> - Codes expire after 5 minutes
`;

export const requestCode = base
  .use(authMiddleware(defaultPermissions))
  .errors({
    MINECRAFT_USER_NOT_FOUND: { status: 404, message: "Minecraft User Not Found" },
    MOJANG_API_ERROR: { status: 502, message: "Mojang API Error" }
  })
  .route({
    description,
    method: "POST",
    path: "/codes/request",
    summary: "Request authentication code for application",
    tags: ["Codes"],
    successDescription: "Verification code generated successfully",
    operationId: "requestCode"
  })
  .input(RequestCodeInput)
  .output(RequestCodeOutput)
  .handler(async ({ input, errors, context }) => {
    const username = await getUsernameFromUuid(input.uuid);
    if (!username) throw errors.MINECRAFT_USER_NOT_FOUND();

    const expiration = new Date(Date.now() + 1000 * 60 * 5); // 5 minutes

    // Clear any old code; the plugin endpoint generates a new one when the player joins.
    await db
      .insert(verificationCodes)
      .values({
        appApiKeyId: context.apiKeyData.id,
        mcuserId: input.uuid,
        expiration
      })
      .onConflictDoUpdate({
        target: [verificationCodes.appApiKeyId, verificationCodes.mcuserId],
        set: { code: null, attempts: 0, expiration }
      });

    return {
      message: "Successfully generated the code.",
      userId: input.uuid,
      expiresAt: expiration.toISOString()
    };
  });
