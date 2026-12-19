import { createHash } from "node:crypto";
import type { Permissions } from "$api/utils";
import { logger } from "$api/utils";
import { os } from "@orpc/server";
import { z } from "zod";
import { type Auth } from "#lib/server/auth";

const fingerprintApiKey = (apiKey: string) => createHash("sha256").update(apiKey).digest("hex").slice(0, 16);

// Define auth errors in a reusable base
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

export const authMiddleware = (requiredPermissions?: Permissions) =>
  authBase.$context<{ auth: Auth; reqHeaders?: Headers }>().middleware(async ({ context, next, errors }) => {
    const { auth, reqHeaders } = context;

    // Extract API key from headers
    const apiKey = reqHeaders?.get("x-api-key");

    // Middleware helper for endpoints that need API key authentication
    if (!apiKey) {
      throw errors.UNAUTHORIZED({
        message: "No API key provided",
        data: { reason: "Missing X-API-Key header" }
      });
    }

    const key = await auth.api.verifyApiKey({
      body: {
        key: apiKey,
        permissions: requiredPermissions
      }
    });

    // verifyApiKey never returns null: failures come back as valid:false with an error code
    if (!key.valid || !key.key) {
      logger.authAttempt(false, undefined, {
        apiKeyFingerprint: fingerprintApiKey(apiKey),
        reason: key.error?.code ?? "Invalid API key"
      });

      if (key.error?.code === "RATE_LIMITED") {
        // details is spread from the plugin's APIError body but missing from its return type
        const { tryAgainIn } = (key.error as { details?: { tryAgainIn?: number } }).details ?? {};
        throw errors.TOO_MANY_REQUESTS({ data: { tryAgainIn } });
      }

      throw errors.FORBIDDEN({
        message: "This API key is not valid or doesn't have the required permissions",
        data: {
          reason: "API key invalid, revoked or missing the required permissions",
          requiredPermissions
        }
      });
    }

    logger.authAttempt(true, key.key.id, { permissions: requiredPermissions });

    return next({
      context: {
        apiKeyData: key.key
      }
    });
  });
