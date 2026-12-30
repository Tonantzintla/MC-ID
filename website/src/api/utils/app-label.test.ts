import { expect, test } from "vitest";
import { appLabel } from "./app-label";

test("keeps an ordinary app name", () => {
  expect(appLabel("  Collectors   Hub ")).toBe("Collectors Hub");
});

test.each(["MC-ID", "M C 1 D", "rnc-id login", "M0jang", "§aServer", "Сервер", "", null])(
  "hides a name that could mislead a player: %s",
  (name) => {
    expect(appLabel(name)).toBe("Unknown app");
  }
);
