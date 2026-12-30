import { differenceInSeconds } from "date-fns";
import { z } from "zod";

export const banFormSchema = z.object({
  reason: z.string().max(255, "Ban reason must be at most 255 characters").default(""),
  expiresAt: z
    .date("Enter a valid date and time")
    .refine((date) => date > new Date(), "Choose a time in the future")
    .nullable()
});

/** Better Auth reads 0 as a permanent ban, so a date always gives at least one second. */
export const banSeconds = (expiresAt: Date | null) =>
  expiresAt ? Math.max(1, differenceInSeconds(expiresAt, new Date())) : undefined;
