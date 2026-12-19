import { appLabel } from "$api/utils/app-label";
import { z } from "zod";

const name = z
  .string()
  .min(5, "Name must be at least 5 characters")
  .max(32, "Name must be at most 32 characters")
  .refine((value) => appLabel(value) === value.trim().replace(/\s+/g, " "), {
    message: "Use letters, numbers, spaces and . _ ' - only, and don't use MC-ID or Mojang in the name"
  });

export const keySchema = z.object({
  name
});

export type KeySchema = typeof keySchema;
