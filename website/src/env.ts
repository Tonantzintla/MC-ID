import { building } from "$app/env";
import { defineEnvVars } from "@sveltejs/kit/env";

// Kept optional like the old $env/dynamic modules; the modules that use them check at runtime.
const optional = (value: string | undefined) => value;

export const variables = defineEnvVars({
  PUBLIC_BASE_URL: { public: true, schema: optional },
  PUBLIC_API_URL: { public: true, schema: optional },
  BETTER_AUTH_SECRET: { schema: optional },
  BETTER_AUTH_URL: { schema: optional },
  DATABASE_URL: {
    // Not set during `vite build` (Docker build stage), required once the app starts.
    schema: (value) => {
      if (!value && !building) throw new Error("DATABASE_URL is required");
      return value as string;
    }
  },
  REDIS_URL: { schema: optional },
  DISCORD_CLIENT_ID: { schema: optional },
  DISCORD_CLIENT_SECRET: { schema: optional },
  ADDRESS_HEADER: { schema: optional },
  MCID_API_KEY: { schema: optional },
  USESEND_API_KEY: { schema: optional },
  USESEND_BASE_URL: { schema: optional }
});
