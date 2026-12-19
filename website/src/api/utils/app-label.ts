export const SITE_APP_LABEL = "MC-ID (link account)";

// Players read this label to decide where a code belongs, so a developer-chosen API key name must not
// pass for MC-ID itself or carry formatting: keep plain ASCII, cap the length, and refuse MC-ID look-alikes.
export function appLabel(name: string | null | undefined) {
  const plain = (name ?? "").normalize("NFKD").replace(/\p{M}/gu, "");
  // Anything else (other scripts, Minecraft § codes, symbols) could disguise the name, so don't show part of it.
  if (/[^A-Za-z0-9 ._'-]/.test(plain)) return "Unknown app";
  const clean = plain.replace(/\s+/g, " ").trim().slice(0, 32).trim();
  const skeleton = clean
    .toLowerCase()
    .replace(/rn/g, "m")
    .replace(/[l1]/g, "i")
    .replace(/0/g, "o")
    .replace(/[^a-z]/g, "");
  if (!clean || skeleton.includes("mcid") || skeleton.includes("mojang")) return "Unknown app";
  return clean;
}
