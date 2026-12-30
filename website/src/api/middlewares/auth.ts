import { createHash } from "node:crypto";
import { hashApiKey, type Permissions } from "$api/utils";
import { os } from "@orpc/server";
import type { RequestHeadersPluginContext } from "@orpc/server/plugins";
import { eq } from "drizzle-orm";
import { useLogger } from "evlog/sveltekit";
import { z } from "zod";
import { db } from "#db";
import { auth } from "#lib/server/auth";
import { apikey } from "#lib/shared/db/schema";

const fingerprintApiKey = (apiKey: string) => createHash("sha256").update(apiKey).digest("hex").slice(0, 16);

export const authBase = os.errors({
  UNAUTHORIZED: {
    status: 401,
    message: "Authentication required",
    data: z
      .object({
        reason: z.string().optional()
      })
      .optional()
  },
  FORBIDDEN: {
    status: 403,
    message: "Insufficient permissions",
    data: z
      .object({
        reason: z.string().optional(),
        requiredPermissions: z.record(z.string(), z.array(z.string())).optional()
      })
      .optional()
  },
  TOO_MANY_REQUESTS: {
    status: 429,
    message: "API key rate limit exceeded",
    data: z
      .object({
        tryAgainIn: z.number().optional().describe("Milliseconds until the key can be used again")
      })
      .optional()
  }
});

async function timeUntilRefill(apiKey: string) {
  const row = await db.query.apikey.findFirst({
    where: eq(apikey.key, hashApiKey(apiKey)),
    columns: { refillInterval: true, lastRefillAt: true, createdAt: true }
  });
  if (!row?.refillInterval) return undefined;
  return Math.max(0, (row.lastRefillAt ?? row.createdAt).getTime() + row.refillInterval - Date.now());
}

export const authMiddleware = (requiredPermissions: Permissions) =>
  authBase.$context<RequestHeadersPluginContext>().middleware(async ({ context, next, errors }) => {
    const apiKey = context.reqHeaders?.get("x-api-key");

    if (!apiKey) {
      throw errors.UNAUTHORIZED({
        message: "No API key provided",
        data: { reason: "Missing X-API-Key header" }
      });
    }

    const { valid, key, error } = await auth.api.verifyApiKey({
      body: {
        key: apiKey,
        permissions: requiredPermissions
      }
    });

    // verifyApiKey never returns null: failures come back as valid:false with an error code
    if (!valid || !key) {
      useLogger().set({
        auth: { apiKeyFingerprint: fingerprintApiKey(apiKey), reason: error?.code ?? "Invalid API key" }
      });

      if (error?.code === "RATE_LIMITED") {
        // details is spread from the plugin's APIError body but missing from its return type
        const { tryAgainIn } = (error as { details?: { tryAgainIn?: number } }).details ?? {};
        throw errors.TOO_MANY_REQUESTS({ data: { tryAgainIn } });
      }
      // The quota of keys that refill per window. Unlike RATE_LIMITED, this error doesn't say how long to wait.
      if (error?.code === "USAGE_EXCEEDED") {
        throw errors.TOO_MANY_REQUESTS({ data: { tryAgainIn: await timeUntilRefill(apiKey) } });
      }

      throw errors.FORBIDDEN({
        message: "This API key is not valid or doesn't have the required permissions",
        data: {
          reason: "API key invalid, revoked or missing the required permissions",
          requiredPermissions
        }
      });
    }

    const log = useLogger();
    log.set({ auth: { apiKeyId: key.id } });

    // better-auth checks only the key itself: a key outlives a ban and the deletion of its owner.
    const owner = await db.query.user.findFirst({
      where: (user) => eq(user.id, key.referenceId),
      columns: { banned: true, banExpires: true }
    });
    if (!owner || (owner.banned && (!owner.banExpires || owner.banExpires > new Date()))) {
      log.set({ auth: { reason: "Owner banned or deleted" } });
      throw errors.FORBIDDEN({
        message: "The owner of this API key is banned or no longer has an account",
        data: { reason: "API key owner banned or deleted" }
      });
    }

    return next({ context: { apiKeyData: key } });
  });
