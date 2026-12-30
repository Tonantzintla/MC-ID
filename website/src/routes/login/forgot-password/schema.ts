import { z } from "zod";
import { email } from "../schema";

export const forgotPasswordSchema = z.object({
  email
});
