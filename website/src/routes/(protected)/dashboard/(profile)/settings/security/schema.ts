import { z } from "zod";
import { newPasswordSchema } from "#routes/login/schema";

export const passwordUpdateSchema = newPasswordSchema.safeExtend({
  "current-password": z.string().min(1, "Enter your current password")
});

export type PasswordUpdateSchema = typeof passwordUpdateSchema;
