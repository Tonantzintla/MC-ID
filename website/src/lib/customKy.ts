import { MCID_API_KEY } from "$app/env/private";
import { PUBLIC_API_URL } from "$app/env/public";
import ky from "ky";

export const MCIDky = ky.create({
  prefix: PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
    "X-API-Key": MCID_API_KEY
  }
});

export const minecraftKy = ky.create({
  prefix: "https://api.minecraftservices.com"
});
