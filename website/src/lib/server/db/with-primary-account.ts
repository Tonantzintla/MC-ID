import { eq } from "drizzle-orm";
import { minecraftAccount } from "#lib/shared/db/schema";

/** Relation config that loads a user's primary Minecraft account and none of the user's own columns. */
export const withPrimaryAccount = {
  columns: {},
  with: { minecraftAccounts: { where: eq(minecraftAccount.primary, true), limit: 1 } }
} as const;
