import { z } from "zod";
import { newPasswordSchema } from "../schema";

export const resetPasswordFormSchema = newPasswordSchema.safeExtend({ token: z.string() });
