import { createRequire } from "node:module";
import { dev } from "$app/env";
import pino from "pino";

export const logger = pino({
  level: dev ? "debug" : "info",
  redact: {
    paths: [
      "apiKey",
      "key",
      "password",
      "token",
      "authorization",
      "req.headers.authorization",
      "req.headers.x-api-key",
      "headers.authorization",
      "headers.x-api-key"
    ],
    censor: "[REDACTED]"
  },
  transport: dev
    ? {
        // Absolute path: pino resolves bare targets from the caller's stack frame, which Vite's module runner hides.
        target: createRequire(import.meta.url).resolve("pino-pretty"),
        options: {
          colorize: true,
          translateTime: "SYS:standard",
          ignore: "hostname,pid",
          errorLikeObjectKeys: ["err", "error", "stack"]
        }
      }
    : undefined,
  base: {
    env: dev ? "development" : "production"
  }
});
