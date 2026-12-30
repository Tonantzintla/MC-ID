import { command, getRequestEvent, query } from "$app/server";
import { z } from "zod";
import { auth } from "#lib/server/auth";

export const getPasskeys = query(async () => {
  const { request } = getRequestEvent();
  return await auth.api.listPasskeys({ headers: request.headers });
});

const updatePasskeySchema = z.object({ id: z.string(), name: z.string() });

export const updatePasskey = command(updatePasskeySchema, async (body) => {
  const { request } = getRequestEvent();
  await auth.api.updatePasskey({ body, headers: request.headers });
  await getPasskeys().refresh();
});

export const deletePasskey = command(z.string(), async (id) => {
  const { request } = getRequestEvent();
  await auth.api.deletePasskey({ body: { id }, headers: request.headers });
  await getPasskeys().refresh();
});
