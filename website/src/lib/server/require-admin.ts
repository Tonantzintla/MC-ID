import { error } from "@sveltejs/kit";
import { isAdmin } from "#lib/roles";

export function requireAdmin(locals: App.Locals) {
  if (!locals.user || !isAdmin(locals.user)) error(403, "Administrator access is required");
  return locals.user;
}
