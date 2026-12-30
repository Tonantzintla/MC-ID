import { command, getRequestEvent, query } from "$app/server";
import { z } from "zod";
import { auth } from "#lib/server/auth";

export const getApiKeys = query(async () => {
  const { headers } = getRequestEvent().request;
  const { apiKeys } = await auth.api.listApiKeys({ headers });
  return apiKeys;
});

export const deleteApiKey = command(z.string(), async (keyId) => {
  const { headers } = getRequestEvent().request;
  await auth.api.deleteApiKey({ body: { keyId }, headers });
  await getApiKeys().refresh();
});
