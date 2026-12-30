import { db } from "#db";
import { withPrimaryAccount } from "#db/with-primary-account";
import type { PageServerLoad } from "./$types";

export const load = (async () => {
  const rawOauthClients = await db.query.oauthClient.findMany({
    columns: { clientId: true, name: true, createdAt: true, disabled: true },
    with: { oauthClientReports: { columns: { status: true } }, user: withPrimaryAccount }
  });

  const oauthClients = rawOauthClients.map(({ user, ...oauthClient }) => ({
    ...oauthClient,
    minecraftAccount: user?.minecraftAccounts[0] ?? null
  }));

  return { oauthClients };
}) satisfies PageServerLoad;

export type OauthClientType = Awaited<ReturnType<typeof load>>["oauthClients"][number];
