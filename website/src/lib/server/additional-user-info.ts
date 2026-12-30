import type { User } from "better-auth";
import { db } from "#db";
import { Scope } from "#lib/scopes";

export async function getAdditionalUserInfo(user: User, requestedScopes: string[]) {
  return {
    ...(requestedScopes.includes(Scope.PROFILE) && {
      accounts: await db.query.minecraftAccount.findMany({
        where: (mc, { eq }) => eq(mc.userId, user.id),
        columns: { uuid: true, primary: true, username: true }
      })
    }),
    ...(requestedScopes.includes(Scope.CONNECTIONS) && {
      connections: await db.query.account.findMany({
        where: (a, { eq, and, ne }) => and(eq(a.userId, user.id), ne(a.providerId, "credential")),
        columns: { providerId: true, accountId: true }
      })
    })
  };
}
