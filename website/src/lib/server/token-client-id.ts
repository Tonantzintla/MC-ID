import { decodeBasicCredentials } from "better-auth/oauth2";

// client_id from the token request body, a private_key_jwt assertion, or HTTP Basic client authentication.
export function tokenRequestClientId(body: unknown, headers: Headers | undefined) {
  const { client_id: fromBody, client_assertion: assertion } = (body ?? {}) as Record<string, unknown>;
  if (typeof fromBody === "string" && fromBody) return fromBody;

  // private_key_jwt: the client is the assertion's subject. Read unverified: the cleanup only removes
  // tokens nobody consents to, so a forged value can't remove anything that should stay.
  if (typeof assertion === "string") {
    try {
      const sub = JSON.parse(Buffer.from(assertion.split(".")[1] ?? "", "base64url").toString("utf8"))?.sub;
      if (typeof sub === "string" && sub) return sub;
    } catch {
      // not a JWT: fall through to Basic auth
    }
  }

  try {
    return decodeBasicCredentials(headers?.get("authorization") ?? "").clientId;
  } catch {
    return null;
  }
}
