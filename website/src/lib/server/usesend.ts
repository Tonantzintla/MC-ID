import { dev } from "$app/env";
import { USESEND_API_KEY, USESEND_BASE_URL } from "$app/env/private";
import { UseSend } from "usesend-js";

if (dev) {
  if (!USESEND_API_KEY) throw new Error("USESEND_API_KEY is not set");
  if (!USESEND_BASE_URL) throw new Error("USESEND_BASE_URL is not set");
}

export const usesend =
  USESEND_API_KEY && USESEND_BASE_URL
    ? new UseSend(USESEND_API_KEY || "USESEND_API_KEY", USESEND_BASE_URL || "http://localhost:3000")
    : null;
