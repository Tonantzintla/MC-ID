import { eq } from "drizzle-orm";
import type { DB } from "#db";
import { user } from "#lib/shared/db/schema";

export type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];

// Serializes Minecraft account changes per MC-ID user, so "exactly one primary" can't be broken by two requests at once.
// Locks in sorted order so two transactions never wait on each other in a cycle.
export async function lockUsers(tx: Tx, userIds: string[]) {
  for (const id of [...new Set(userIds)].sort()) {
    await tx.select({ id: user.id }).from(user).where(eq(user.id, id)).for("update");
  }
}
