import { expect, test } from "vitest";
import { newPasswordSchema } from "./schema";

const check = async (password: string, confirm = password) =>
  (await newPasswordSchema.safeParseAsync({ "new-password": password, "confirm-password": confirm })).success;

test("asks for a strong password, typed the same twice", async () => {
  expect(await check("short")).toBe(false);
  expect(await check("password123")).toBe(false);
  expect(await check("correct horse battery staple")).toBe(true);
  expect(await check("correct horse battery staple", "something else")).toBe(false);
});
