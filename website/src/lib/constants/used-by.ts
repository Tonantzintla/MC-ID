export const servicesUsingMCID = [
  {
    src: "/assets/images/used-by/skycrypt.webp",
    name: "SkyCrypt",
    link: "https://sky.shiiyu.moe"
  },
  {
    src: "/assets/images/used-by/MinionAH.webp",
    name: "MinionAH",
    link: "https://minionah.com"
  },
  {
    src: "/assets/images/used-by/2B2T Utils.png",
    name: "2B2T Utils",
    link: "https://2b2t.cx/"
  },
  {
    src: "/assets/images/used-by/collectors-hub.webp",
    name: "Collectors Hub",
    link: "https://discord.gg/collectorshub"
  }
];

/** Host plus path without a trailing slash, e.g. `discord.gg/collectorshub`. */
export const displayUrl = (link: string) => {
  const url = new URL(link);
  return (url.host + url.pathname).replace(/\/$/, "");
};
