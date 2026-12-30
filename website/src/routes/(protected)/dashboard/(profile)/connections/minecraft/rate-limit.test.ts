import { expect, test } from "vitest";
import { limitCalls } from "./rate-limit";

test("allows 20 calls per user in 5 minutes", () => {
  for (let i = 0; i < 20; i++) limitCalls("a", 0);
  expect(() => limitCalls("a", 0)).toThrow(expect.objectContaining({ status: 429 }));
  expect(() => limitCalls("b", 0)).not.toThrow();
  expect(() => limitCalls("a", 5 * 60 * 1000)).not.toThrow();
});
