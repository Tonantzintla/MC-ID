import type { RequestEvent } from "@sveltejs/kit";
import { getOAuthQuery } from "#lib/oauth-query";
import { isAdmin } from "#lib/roles";

type AccessEvent = Pick<RequestEvent, "isRemoteRequest" | "locals" | "route" | "url">;

/** Where a request must go instead of the page it asked for, or undefined when it may continue. */
export function accessRedirect({ isRemoteRequest, locals, route, url }: AccessEvent) {
  const isProtected = route.id?.includes("(protected)");
  if (!locals.user) return isProtected || isRemoteRequest ? "/login" : undefined;

  if (route.id?.includes("(admin)") && !isAdmin(locals.user)) return "/dashboard";
  if (route.id === "/login" && !getOAuthQuery(url.searchParams)) return "/dashboard";

  const needsAccount = isProtected && url.pathname !== "/logout";
  if (needsAccount && !locals.primaryMcAccount && !url.pathname.startsWith("/dashboard/connections/minecraft")) {
    // Keep the app's signed request, so the page can restart the sign-in after linking.
    return `/dashboard/connections/minecraft${url.pathname === "/dashboard/oauth/authorize" ? url.search : ""}`;
  }
}
