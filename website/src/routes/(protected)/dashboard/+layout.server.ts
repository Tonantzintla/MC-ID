import { SIDEBAR_COOKIE_NAME } from "$ui/sidebar/constants";
import type { LayoutServerLoad } from "./$types";

export const load = (async ({ locals, cookies }) => {
  return {
    user: locals.user,
    primaryMcAccount: locals.primaryMcAccount,
    sidebarOpen: cookies.get(SIDEBAR_COOKIE_NAME) !== "false"
  };
}) satisfies LayoutServerLoad;
