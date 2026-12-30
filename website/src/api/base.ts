import { authBase } from "$api/middlewares/auth";
import { ORPCError } from "@orpc/server";
import type { RequestHeadersPluginContext } from "@orpc/server/plugins";
import { useLogger } from "evlog/sveltekit";

export const base = authBase
  .errors({ INTERNAL_ERROR: { status: 500, message: "Internal Server Error" } })
  .$context<RequestHeadersPluginContext>()
  .use(async ({ path, next, errors }) => {
    const log = useLogger();
    log.set({ operation: path.join(".") });
    try {
      return await next();
    } catch (cause) {
      const error = cause instanceof ORPCError ? cause : errors.INTERNAL_ERROR({ cause });
      // Never log the input: it can hold a verification code.
      if (error.status >= 500) log.error(error);
      else log.warn("API call refused", { code: error.code });
      throw error;
    }
  });
