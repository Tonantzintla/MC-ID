import { defineEvlog } from "evlog";
import { createFsDrain } from "evlog/fs";

export default defineEvlog({
  service: "mc-id-website",
  // Local NDJSON under .evlog/logs, in development only.
  drain: import.meta.env.DEV ? createFsDrain() : undefined,
  // evlog redacts only in production unless this is set.
  redact: {
    paths: ["apiKey", "key", "authorization", "x-api-key"],
    patterns: [
      // better-auth's reset links carry the token in the path.
      /(?<=\/reset-password\/)[^/?#\s]+/g,
      // Drizzle puts the values of a failed query in the error message.
      /(?<=\nparams: )[\s\S]+?(?=\n\s+at |$)/g
    ]
  }
});
