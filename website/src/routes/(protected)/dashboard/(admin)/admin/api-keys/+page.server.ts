import { db } from "#db";
import { withPrimaryAccount } from "#db/with-primary-account";
import type { PageServerLoad } from "./$types";

export const load = (async () => {
  const rawApiKeys = await db.query.apikey.findMany({
    columns: { start: false, key: false },
    with: { user: withPrimaryAccount }
  });

  const apiKeys = rawApiKeys.map(({ user, ...apiKey }) => ({
    ...apiKey,
    // No foreign key ties a key to its owner, so user is null once that account is deleted.
    minecraftAccount: user?.minecraftAccounts[0] ?? null
  }));

  return { apiKeys };
}) satisfies PageServerLoad;

export type ApiKeyType = Awaited<ReturnType<typeof load>>["apiKeys"][number];
