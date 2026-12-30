import { expect, test } from "vitest";
import { fetchPublic, isPublicAddress } from "./fetch-public";

test.each([
  "127.0.0.1",
  "10.1.2.3",
  "172.16.0.1",
  "192.168.1.1",
  "169.254.169.254",
  "0.0.0.0",
  "::1",
  "fd00::1",
  "fe80::1",
  "::ffff:10.0.0.1"
])("refuses the internal address %s", (address) => {
  expect(isPublicAddress(address)).toBe(false);
});

test.each(["1.1.1.1", "2606:4700:4700::1111"])("accepts the public address %s", (address) => {
  expect(isPublicAddress(address)).toBe(true);
});

test.each(["http://1.1.1.1/a.png", "https://127.0.0.1/a.png", "https://2130706433/a.png", "https://[::1]/a.png"])(
  "never connects to %s",
  async (url) => {
    await expect(fetchPublic(new URL(url), AbortSignal.timeout(1000))).rejects.toThrow("Refused");
  }
);
