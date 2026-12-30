import { createHash, randomInt } from "node:crypto";
import { ORPCError } from "@orpc/server";
import { HTTPError } from "ky";
import { minecraftKy } from "#lib/custom-ky";

export type Permissions = {
  [resourceType: string]: string[];
};

export const defaultPermissions = { codes: ["request", "verify"] };

export const MAX_CODE_ATTEMPTS = 5;

/** Returns null when Mojang has no player with this UUID. */
export async function getUsernameFromUuid(uuid: string) {
  try {
    const { name } = await minecraftKy(`minecraft/profile/lookup/${uuid}`, { timeout: 5000 }).json<{ name: string }>();
    return name;
  } catch (cause) {
    if (cause instanceof HTTPError && cause.response.status === 404) return null;
    throw new ORPCError("MOJANG_API_ERROR", { message: "Error fetching data from Mojang API", status: 502, cause });
  }
}

export const generateSixDigitCode = () => randomInt(100000, 1000000).toString();

/** The way better-auth stores API keys: unpadded base64url SHA-256. */
export const hashApiKey = (apiKey: string) => createHash("sha256").update(apiKey).digest("base64url");
