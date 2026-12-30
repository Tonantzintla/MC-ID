import { command, getRequestEvent } from "$app/server";
import { error } from "@sveltejs/kit";
import { z } from "zod";
import { auth } from "#lib/server/auth";

export const resetSecret = command(z.string(), async (client_id) => {
  const { locals, request } = getRequestEvent();
  if (!locals.user) error(401, "Unauthorized");
  const { client_secret } = await auth.api.rotateClientSecret({ body: { client_id }, headers: request.headers });
  return client_secret;
});

export const deleteApp = command(z.string(), async (client_id) => {
  const { locals, request } = getRequestEvent();
  if (!locals.user) error(401, "Unauthorized");
  await auth.api.deleteOAuthClient({ body: { client_id }, headers: request.headers });
});
