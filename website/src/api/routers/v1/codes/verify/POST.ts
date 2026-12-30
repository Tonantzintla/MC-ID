import { base } from "$api/base";
import { authMiddleware } from "$api/middlewares/auth";
import { MinecraftUUIDSchema, VerificationCodeSchema } from "$api/schemas";
import { defaultPermissions, getUsernameFromUuid, MAX_CODE_ATTEMPTS } from "$api/utils";
import { logger } from "$api/utils/logger";
import { and, eq, gte, isNotNull, lt, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "#db";
import { verificationCodes } from "#lib/shared/db/schema";

const VerifyCodeInput = z
  .object({
    code: VerificationCodeSchema,
    uuid: MinecraftUUIDSchema
  })
  .meta({
    title: "Verify Code Input",
    description: "Request body for verifying an authentication code",
    examples: [
      {
        code: "123456",
        uuid: "069a79f444e94726a5befca90e38aaf5"
      }
    ]
  });

const VerifyCodeOutput = z
  .object({
    userId: MinecraftUUIDSchema.describe("Minecraft player UUID (32-character hex string)"),
    username: z.string().min(1).max(16).describe("Current Minecraft username from Mojang API")
  })
  .meta({
    title: "Verify Code Response",
    description: "Successful code verification response with player information",
    examples: [
      {
        userId: "069a79f444e94726a5befca90e38aaf5",
        username: "Notch"
      }
    ]
  });

const description = `
Verify a 6-digit verification code to authenticate a Minecraft player with your application.

> [!note] Important Notes:  
> - Codes are single-use and deleted after verification
> - Codes expire after 5 minutes
> - After ${MAX_CODE_ATTEMPTS} wrong attempts the code stops working and you have to request a new one
  `;

export const verifyCode = base
  .use(authMiddleware(defaultPermissions))
  .errors({
    CODE_EXPIRED: { status: 410, message: "Wrong or expired code" },
    MINECRAFT_USER_NOT_FOUND: { status: 404, message: "Minecraft User Not Found" },
    MOJANG_API_ERROR: { status: 502, message: "Mojang API Error" }
  })
  .route({
    description,
    method: "POST",
    path: "/codes/verify",
    summary: "Verify authentication code for application",
    tags: ["Codes"],
    successDescription: "Code verified successfully",
    operationId: "verifyCode"
  })
  .input(VerifyCodeInput)
  .output(VerifyCodeOutput)
  .handler(async ({ input, errors, context }) => {
    // One statement checks the attempt and counts a miss, so parallel guesses can't get past the limit.
    const [record] = await db
      .update(verificationCodes)
      .set({ attempts: sql`${verificationCodes.attempts} + (${verificationCodes.code} <> ${input.code})::int` })
      .where(
        and(
          eq(verificationCodes.appApiKeyId, context.apiKeyData.id),
          eq(verificationCodes.mcuserId, input.uuid),
          gte(verificationCodes.expiration, new Date()),
          isNotNull(verificationCodes.code),
          lt(verificationCodes.attempts, MAX_CODE_ATTEMPTS)
        )
      )
      .returning({ id: verificationCodes.id, code: verificationCodes.code });
    if (record?.code !== input.code) throw errors.CODE_EXPIRED();

    // Runs before the code is claimed, so a Mojang outage doesn't use up a correct code.
    const username = await getUsernameFromUuid(input.uuid);
    if (!username) throw errors.MINECRAFT_USER_NOT_FOUND();

    // Atomic claim: of several concurrent calls with the right code, only one gets the row back.
    const claimed = await db
      .delete(verificationCodes)
      .where(and(eq(verificationCodes.id, record.id), eq(verificationCodes.code, input.code)))
      .returning({ id: verificationCodes.id });
    if (claimed.length === 0) throw errors.CODE_EXPIRED();

    logger.info({ uuid: input.uuid, username }, "Code verified");

    return { userId: input.uuid, username };
  });
