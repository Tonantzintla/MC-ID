import { error } from "@sveltejs/kit";

const WINDOW_MS = 5 * 60 * 1000;
const MAX_CALLS = 20;

// shortcut: counts in this process only, move it to a shared store when the site runs on more than one.
const calls = new Map<string, number>();
let windowEnd = 0;

/** All users share MC-ID's own API key, so this stops one of them from using up its limit. */
export function limitCalls(userId: string, now = Date.now()) {
  if (now >= windowEnd) {
    calls.clear();
    windowEnd = now + WINDOW_MS;
  }

  const count = (calls.get(userId) ?? 0) + 1;
  calls.set(userId, count);
  if (count > MAX_CALLS) error(429, "Too many attempts. Wait 5 minutes and try again.");
}
