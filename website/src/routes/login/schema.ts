import { loadZxcvbn } from "$ui/extras/password/zxcvbn";
import { z } from "zod";

export const email = z.email("Invalid email address");

export const loginFormSchema = z.object({
  email,
  "current-password": z.string().min(1, "Enter your password")
});

/** The one password rule for signup, reset and password change. Add other fields with `safeExtend`. */
export const newPasswordSchema = z
  .object({
    "new-password": z
      .string()
      .min(8, { error: "Passwords are at least 8 characters long", abort: true })
      .refine(async (password) => (await loadZxcvbn()).check(password).score >= 3, "Password is too weak"),
    "confirm-password": z.string()
  })
  .refine((data) => data["new-password"] === data["confirm-password"], {
    message: "The new password and confirmation password must match",
    path: ["confirm-password"]
  });

export const signupFormSchema = newPasswordSchema.safeExtend({ email });

export type LoginFormSchema = typeof loginFormSchema;
export type SignupFormSchema = typeof signupFormSchema;
