import { building } from "$app/env";
import { redirect } from "@sveltejs/kit";
import { sequence, type Handle, type ServerInit } from "@sveltejs/kit/hooks";
import { svelteKitHandler } from "better-auth/svelte-kit";
import { runMigrations } from "#db/migrate";
import { getOAuthQuery } from "#lib/oauth-query";
import { UserRole } from "#lib/roles";
import { auth } from "#lib/server/auth"; // path to your auth file
import { cleanupDbCron } from "#lib/server/crons/cleanup-db";

export const init: ServerInit = async () => {
  if (!building) {
    await runMigrations();
    cleanupDbCron.execute();
    cleanupDbCron.start();
    console.info("[Cron] Database cleanup cron job executed and started");
    process.on("sveltekit:shutdown", async (reason) => {
      console.info(`[Shutdown] SvelteKit is shutting down: ${reason}`);
      cleanupDbCron.stop();
      cleanupDbCron.destroy();
      console.info("[Shutdown] Cleanup cron job stopped and destroyed");
      process.exit(0);
    });
  }
};

const formContentTypes = ["application/x-www-form-urlencoded", "multipart/form-data", "text/plain"];

// SvelteKit's CSRF check is off (`csrf.trustedOrigins: ["*"]`) because it also rejects form POSTs without an Origin
// header, which is how OAuth clients call the token, revoke and introspect endpoints server-to-server. This is the same
// check, minus /api/auth: better-auth runs its own origin check there.
const csrfHandler = (async ({ event, resolve }) => {
  const { request, url } = event;
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const isForm = !contentType || formContentTypes.includes(contentType);
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(request.method);
  if (isForm && isMutation && request.headers.get("origin") !== url.origin && !url.pathname.startsWith("/api/auth/")) {
    return new Response(`Cross-site ${request.method} form submissions are forbidden`, { status: 403 });
  }
  return resolve(event);
}) satisfies Handle;

const protectedRouteGroupName = "(protected)";
const protectedAdminRouteGroupName = "(admin)";
const signInPath = "/login";

const betterAuthHandler = (async ({ event, resolve }) => {
  return svelteKitHandler({
    event,
    resolve,
    auth,
    building
  });
}) satisfies Handle;

const betterAuthSessionHandler = (async ({ event, resolve }) => {
  const session = await auth.api.getSession({
    headers: event.request.headers
  });

  event.locals.session = session?.session;
  event.locals.user = session?.user;
  event.locals.primaryMcAccount = session?.primaryMcAccount;

  return resolve(event);
}) satisfies Handle;

const protectedHandler = (async ({ event, resolve }) => {
  const { locals, route, url } = event;
  if (!locals.user) {
    if (route.id?.includes(protectedRouteGroupName) || event.isRemoteRequest) {
      redirect(307, signInPath);
    }
  }
  if (locals.user) {
    const roles = (locals.user.role ? locals.user.role.split(",") : []) as UserRole[];
    const isAdmin = roles.includes(UserRole.Admin);
    if (route.id?.includes(protectedAdminRouteGroupName) && !isAdmin) {
      console.info("Redirecting to dashboard as user lacks admin role.");
      redirect(307, "/dashboard");
    }
  }
  if (locals.user && locals.session) {
    if (route.id === signInPath && !getOAuthQuery(url.searchParams)) {
      redirect(307, "/dashboard");
    }
  }
  if (!locals.primaryMcAccount && url.pathname !== "/logout") {
    if (route.id?.includes(protectedRouteGroupName) && !url.pathname.startsWith("/dashboard/connections/minecraft")) {
      console.info("Redirecting to Minecraft connections setup as no primary Minecraft account is linked.");
      redirect(307, "/dashboard/connections/minecraft");
    }
  }
  return resolve(event);
}) satisfies Handle;

const headersHandler = (async ({ event, resolve }) => {
  const response = await resolve(event);

  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");

  if (event.url.pathname.startsWith("/api")) {
    // Minimal security headers for API endpoints
    response.headers.set("Referrer-Policy", "no-referrer");
  } else {
    // Security headers for web endpoints
    response.headers.set("X-Frame-Options", "SAMEORIGIN");
    response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    response.headers.set(
      "Permissions-Policy",
      "accelerometer=(), autoplay=(), camera=(), encrypted-media=(), fullscreen=(), gyroscope=(), interest-cohort=(), magnetometer=(), microphone=(), midi=(), payment=(), picture-in-picture=(), publickey-credentials-get=(self), sync-xhr=(), usb=(), xr-spatial-tracking=(), geolocation=()"
    );

    // Cross-Origin policies
    response.headers.set("Cross-Origin-Embedder-Policy", "unsafe-none");
    response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
    response.headers.set("Cross-Origin-Resource-Policy", "cross-origin");

    // Legacy XSS protection
    response.headers.set("X-XSS-Protection", "1; mode=block");
  }
  return response;
}) satisfies Handle;

export const handle = sequence(
  csrfHandler,
  betterAuthHandler,
  betterAuthSessionHandler,
  protectedHandler,
  headersHandler
) satisfies Handle;
