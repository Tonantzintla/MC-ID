import { auth } from "#lib/server/auth";
import type { PageServerLoad } from "./$types";

export const load = (async ({ request }) => {
  const { users } = await auth.api.listUsers({
    headers: request.headers,
    // shortcut: sends every user (the default stops at 100), page on the server once there are thousands.
    query: { limit: Number.MAX_SAFE_INTEGER, sortBy: "createdAt", sortDirection: "desc" }
  });
  // Better Auth swallows database errors here and answers with an empty list.
  if (!users.length) throw new Error("listUsers returned no users");

  return { users };
}) satisfies PageServerLoad;
