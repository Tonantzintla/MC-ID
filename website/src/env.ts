import { building } from "$app/env";
import { defineEnvVars } from "@sveltejs/kit/env";

// A missing optional value turns its feature off or fails when it is first used.
const optional = (value: string | undefined) => value;

// `vite build` runs without settings (Docker build stage) and uses `buildValue`; the started app refuses to run without.
const required = (buildValue: string) => (value: string | undefined) => {
  if (!value && !building) throw new Error("Value is required");
  return value || buildValue;
};

export const variables = defineEnvVars({
  PUBLIC_BASE_URL: { public: true, schema: required("http://localhost:3000") },
  BETTER_AUTH_SECRET: { schema: required("build-time-placeholder-secret-for-sveltekit-build") },
  DATABASE_URL: { schema: required("") },
  DISCORD_CLIENT_ID: { schema: optional },
  DISCORD_CLIENT_SECRET: { schema: optional },
  ADDRESS_HEADER: { schema: optional },
  MCID_API_KEY: { schema: optional },
  USESEND_API_KEY: { schema: optional },
  USESEND_BASE_URL: { schema: optional }
});
