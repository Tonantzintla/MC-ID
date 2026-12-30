import { z } from "zod";

export const profileUpdateSchema = z.object({
  email: z.email("The email must be a valid email address")
});
export const accountDeletionSchema = z.object({
  ["current-password"]: z.string().min(8, "Passwords are at least 8 characters long"),
  confirm: z.string().refine((value) => value === "DELETE", {
    message: "You must type 'DELETE' to confirm account deletion"
  })
});
