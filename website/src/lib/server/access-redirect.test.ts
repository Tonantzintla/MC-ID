import type { RequestEvent } from "@sveltejs/kit";
import { expect, test } from "vitest";
import { accessRedirect } from "./access-redirect";

const user = { role: "user" } as App.Locals["user"];
const admin = { role: "user,admin" } as App.Locals["user"];
const primaryMcAccount = { uuid: "0".repeat(32), username: "Steve" };

const go = (routeId: string, path: string, locals: Omit<App.Locals, "log">, isRemoteRequest = false) =>
  accessRedirect({
    route: { id: routeId } as RequestEvent["route"],
    url: new URL(path, "https://mc-id.com"),
    locals: locals as App.Locals,
    isRemoteRequest
  });

test("signed-out visitors reach public pages only", () => {
  expect(go("/", "/", {})).toBeUndefined();
  expect(go("/(protected)/dashboard", "/dashboard", {})).toBe("/login");
  expect(go("/", "/_app/remote/x", {}, true)).toBe("/login");
});

test("admin pages need the admin role", () => {
  const route = "/(protected)/dashboard/(admin)/admin/users";
  expect(go(route, "/dashboard/admin/users", { user, primaryMcAccount })).toBe("/dashboard");
  expect(go(route, "/dashboard/admin/users", { user: admin, primaryMcAccount })).toBeUndefined();
});

test("a user without a Minecraft account links one first and keeps the app's sign-in request", () => {
  expect(go("/(protected)/dashboard", "/dashboard", { user })).toBe("/dashboard/connections/minecraft");
  expect(go("/(protected)/dashboard/oauth/authorize", "/dashboard/oauth/authorize?client_id=a&sig=b", { user })).toBe(
    "/dashboard/connections/minecraft?client_id=a&sig=b"
  );
  expect(go("/(protected)/logout", "/logout", { user })).toBeUndefined();
});

test("signed-in users skip the login page, unless an app sent them", () => {
  expect(go("/login", "/login", { user, primaryMcAccount })).toBe("/dashboard");
  expect(go("/login", "/login?client_id=a&ba_param=client_id&sig=b", { user, primaryMcAccount })).toBeUndefined();
});
