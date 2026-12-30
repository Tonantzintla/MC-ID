import { z } from "zod";
import { db } from "#db";
import { getOAuthQuery } from "#lib/oauth-query";
import { Scope, supportedClaims } from "#lib/scopes";
import type { MCIDOAuthClient } from "#lib/types/oauth";
import type { PageServerLoad } from "./$types";

const claimsSchema = z.object({ userinfo: z.record(z.string(), z.unknown()).optional() });

const invalidRequest = {
  error: "This sign-in request is not valid",
  description: "Part of the request is missing or incorrect. Go back to the app and start again."
};

export const load = (async ({ url }) => {
  const params = url.searchParams;

  const clientId = params.get("client_id");
  const scope = params.get("scope")?.split(/\s+/).filter(Boolean);

  if (
    !getOAuthQuery(params) ||
    !clientId ||
    !scope?.length ||
    scope.some((value) => !Object.values(Scope).includes(value as Scope))
  ) {
    return invalidRequest;
  }

  let requestedClaims: string[];
  try {
    const claims = claimsSchema.parse(JSON.parse(params.get("claims") || "{}"));
    // The signature is only checked on consent, so a hand-made link can put any text here.
    requestedClaims = supportedClaims.filter((claim) => claim in (claims.userinfo ?? {}));
  } catch {
    return invalidRequest;
  }

  const client = await db.query.oauthClient.findFirst({
    where: (table, { eq }) => eq(table.clientId, clientId),
    columns: {
      clientId: true,
      name: true,
      uri: true,
      icon: true,
      tos: true,
      policy: true,
      disabled: true,
      metadata: true
    }
  });
  if (!client || client.disabled) {
    return {
      error: "This app is not available",
      description: "It does not exist or has been disabled."
    };
  }

  const { description, verified } = (client.metadata ?? {}) as Pick<MCIDOAuthClient, "description" | "verified">;

  return {
    app: {
      clientId: client.clientId,
      name: client.name,
      uri: client.uri,
      icon: client.icon,
      tos: client.tos,
      policy: client.policy,
      description,
      verified
    },
    scope,
    requestedClaims
  };
}) satisfies PageServerLoad;
