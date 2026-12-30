import ky from "ky";

// https://minecraft.wiki/w/Mojang_API
export const minecraftKy = ky.create({
  prefix: "https://api.minecraftservices.com"
});
