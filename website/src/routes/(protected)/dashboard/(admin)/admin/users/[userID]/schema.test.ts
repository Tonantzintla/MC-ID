import { expect, test } from "vitest";
import { banFormSchema, banSeconds } from "./schema";

test("a past or unreadable date is refused, never a permanent ban", () => {
  expect(banFormSchema.safeParse({ reason: "", expiresAt: new Date(Date.now() - 1000) }).success).toBe(false);
  expect(banFormSchema.safeParse({ reason: "", expiresAt: new Date("nope") }).success).toBe(false);
});

test("only an empty date bans permanently", () => {
  expect(banSeconds(null)).toBeUndefined();
  expect(banSeconds(new Date(Date.now() + 100))).toBe(1);
  expect(banSeconds(new Date(Date.now() + 3_600_500))).toBe(3600);
});
