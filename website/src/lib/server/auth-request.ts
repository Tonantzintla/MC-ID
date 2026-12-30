import { error, type RequestEvent } from "@sveltejs/kit";
import { parseSetCookieHeader, toCookieOptions } from "better-auth/cookies";
import { auth } from "#lib/server/auth";

const messages: Record<string, string> = {
  INVALID_PASSWORD: "Your current password is wrong.",
  INVALID_TOKEN: "This reset link is invalid or has expired. Request a new link.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "This email may already have an account. Log in or reset your password.",
  invalid_signature: "This sign-in request has expired. Go back to the app and try again."
};

/** Posts to Better Auth through `auth.handler`, because calls through `auth.api` skip its rate limiter. */
export async function authRequest(
  event: RequestEvent,
  path: `/${string}`,
  body: Record<string, unknown>,
  fallback: string
): Promise<{ status: number; error?: string; url?: string }> {
  const headers = new Headers(event.request.headers);
  headers.set("content-type", "application/json");
  headers.delete("content-length");
  const response = await auth.handler(
    new Request(new URL(`/api/auth${path}`, event.url), { method: "POST", headers, body: JSON.stringify(body) })
  );

  // The sveltekitCookies plugin leaves the cookies of handler calls on the response.
  for (const [name, attributes] of parseSetCookieHeader(response.headers.get("set-cookie") ?? "")) {
    event.cookies.set(name, attributes.value, { ...toCookieOptions(attributes), path: attributes.path || "/" });
  }

  const { status } = response;
  // Better Auth has already logged the cause.
  if (status >= 500) error(500, "Something went wrong. Please try again later.");
  if (status === 429) return { status, error: "Too many attempts. Wait a minute and try again." };

  // Native form posts are answered with a Location header, fetches with a url in the body.
  const location = response.headers.get("location");
  if (location) return { status, url: location };
  const data = await response.json();
  if (!response.ok) return { status, error: messages[data.code ?? data.error] ?? fallback };
  return { status, url: data.redirect ? data.url : undefined };
}
