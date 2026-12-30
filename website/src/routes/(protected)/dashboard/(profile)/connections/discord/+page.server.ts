import { auth } from "#lib/server/auth";
import type { PageServerLoad } from "./$types";

export const load = (async ({ request }) => {
  const accounts = await auth.api.listUserAccounts({
    headers: request.headers
  });

  const discord = accounts.find((account) => account.providerId === "discord");

  if (!discord) {
    return { discordAccount: undefined };
  }

  // Discord may reject the stored token or be down. The page must still offer to unlink.
  const info = await auth.api
    .accountInfo({
      query: { accountId: discord.id },
      headers: request.headers
    })
    .catch((err) => {
      console.error("Error loading the Discord profile:", err);
      return null;
    });
  const profile = info?.data as { avatar?: string; banner?: string; username?: string } | undefined;

  return {
    discordAccount: {
      discordId: discord.accountId,
      name: info?.user.name,
      image: info?.user.image,
      username: profile?.username,
      avatar: profile?.avatar,
      banner: profile?.banner
    }
  };
}) satisfies PageServerLoad;
