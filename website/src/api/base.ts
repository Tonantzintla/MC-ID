import { authBase } from "$api/middlewares/auth";
import { logger } from "$api/utils/logger";
import { ORPCError } from "@orpc/server";
import type { RequestHeadersPluginContext } from "@orpc/server/plugins";

export const base = authBase
  .errors({ INTERNAL_ERROR: { status: 500, message: "Internal Server Error" } })
  .$context<RequestHeadersPluginContext>()
  .use(async ({ path, next, errors }) => {
    const startTime = Date.now();
    try {
      const result = await next();
      logger.info({ path, duration: Date.now() - startTime }, "API call succeeded");
      return result;
    } catch (cause) {
      const error = cause instanceof ORPCError ? cause : errors.INTERNAL_ERROR({ cause });
      const duration = Date.now() - startTime;
      // Never log the input: it can hold a verification code.
      if (error.status >= 500) logger.error({ path, duration, err: error }, "API call failed");
      else logger.warn({ path, duration, code: error.code }, "API call refused");
      throw error;
    }
  });
