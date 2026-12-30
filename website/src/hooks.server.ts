import { building } from "$app/env";
import { redirect } from "@sveltejs/kit";
import { sequence, type Handle, type HandleServerError, type ServerInit } from "@sveltejs/kit/hooks";
import { svelteKitHandler } from "better-auth/svelte-kit";
import { initLogger, toLoggerConfig, toMiddlewareOptions } from "evlog";
import { createEvlogHooks } from "evlog/sveltekit";
import { createInitialModeExpression } from "mode-watcher";
import { runMigrations } from "#db/migrate";
import { accessRedirect } from "#lib/server/access-redirect";
import { auth } from "#lib/server/auth";
import { startCleanup } from "#lib/server/crons/cleanup-db";
import config from "../evlog.config";

initLogger(toLoggerConfig(config));

const evlogHooks = createEvlogHooks(toMiddlewareOptions(config));

export const init: ServerInit = async () => {
  if (building) return;
  await runMigrations();
  void startCleanup();
  // Open database connections would keep the process alive.
  process.on("sveltekit:shutdown", () => process.exit(0));
};

const formContentTypes = ["application/x-www-form-urlencoded", "multipart/form-data", "text/plain", "text/ping"];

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

const betterAuthHandler = (({ event, resolve }) =>
  svelteKitHandler({ event, resolve, auth, building })) satisfies Handle;

const sessionHandler = (async ({ event, resolve }) => {
  // The API authenticates with keys and never reads locals.
  if (event.url.pathname.startsWith("/api/")) return resolve(event);

  const session = await auth.api.getSession({
    headers: event.request.headers,
    // The cached session can be 5 minutes old, which is too long for a removed admin. A remote call names its own route,
    // so it cannot be trusted to say it is an admin one.
    query: { disableCookieCache: event.isRemoteRequest || event.route.id?.includes("(admin)") }
  });

  event.locals.session = session?.session;
  event.locals.user = session?.user;
  event.locals.primaryMcAccount = session?.primaryMcAccount;

  return resolve(event);
}) satisfies Handle;

const accessHandler = (({ event, resolve }) => {
  const location = accessRedirect(event);
  if (location) redirect(303, location);
  return resolve(event);
}) satisfies Handle;

const initialMode = createInitialModeExpression({ defaultMode: "dark" });

const headersHandler = (async ({ event, resolve }) => {
  const response = await resolve(event, {
    transformPageChunk: ({ html }) => html.replace("%mode%", () => initialMode)
  });

  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  if (!event.url.pathname.startsWith("/api/")) {
    response.headers.set("X-Frame-Options", "SAMEORIGIN");
    response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
    response.headers.set(
      "Permissions-Policy",
      "accelerometer=(), autoplay=(), camera=(), encrypted-media=(), fullscreen=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), picture-in-picture=(), publickey-credentials-get=(self), sync-xhr=(), usb=(), xr-spatial-tracking=(), geolocation=()"
    );
  }
  return response;
}) satisfies Handle;

// evlog times everything after it. Headers come next, because better-auth and the CSRF check answer without calling the
// handlers after them.
export const handle = sequence(
  // evlog types `platform` for Cloudflare and Netlify only.
  evlogHooks.handle as Handle,
  headersHandler,
  csrfHandler,
  betterAuthHandler,
  sessionHandler,
  accessHandler
) satisfies Handle;

export const handleError: HandleServerError = (input) => {
  const { log } = input.event.locals;
  // evlog records only thrown errors, not why a remote function refused its arguments.
  if (input.kind === "validation") {
    log.warn("Remote function validation failed", {
      validation: { remote: input.remote?.name, issues: input.issues }
    });
  }
  // An error from one of the hooks above is already on the event, and evlog warns when it is added again.
  if (!log.getContext().error) return evlogHooks.handleError(input);
};
