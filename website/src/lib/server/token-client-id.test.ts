import { expect, test } from "vitest";
import { tokenRequestClientId } from "./token-client-id";

const basic = (value: string) => new Headers({ authorization: `Basic ${btoa(value)}` });
const assertion = (payload: unknown) => `x.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.x`;

test("reads the client id from the body, the signed assertion or Basic authentication", () => {
  expect(tokenRequestClientId({ client_id: "body" }, basic("header:secret"))).toBe("body");
  expect(tokenRequestClientId({ client_assertion: assertion({ sub: "jwt" }) }, undefined)).toBe("jwt");
  expect(tokenRequestClientId({}, basic("header:secret"))).toBe("header");
});

test("returns null for anything unreadable", () => {
  expect(tokenRequestClientId(undefined, undefined)).toBeNull();
  expect(tokenRequestClientId({ client_assertion: "not a token" }, new Headers())).toBeNull();
});
