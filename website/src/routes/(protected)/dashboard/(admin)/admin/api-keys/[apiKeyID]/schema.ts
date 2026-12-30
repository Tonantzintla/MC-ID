import { z } from "zod";

// Both columns are 32-bit integers in Postgres.
const MAX_INT = 2_147_483_647;

export const updateKeySchema = z.object({
  enabled: z.boolean(),
  limited: z.boolean(),
  refillInterval: z
    .int("Enter a whole number")
    .min(1, "Time window must be at least 1 ms")
    .max(MAX_INT, `Time window must be at most ${MAX_INT} ms (about 24 days)`),
  refillAmount: z
    .int("Enter a whole number")
    .min(1, "Requests must be at least 1")
    .max(MAX_INT, `Requests must be at most ${MAX_INT}`)
});
