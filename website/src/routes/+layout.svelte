<script lang="ts">
  import { beforeNavigate } from "$app/navigation";
  import { page, updated } from "$app/state";
  import * as Tooltip from "$ui/tooltip";
  import { ModeWatcher, mode } from "mode-watcher";
  import { setContext } from "svelte";
  import SvelteSeo from "svelte-seo";
  import { Toaster, type ToasterProps } from "svelte-sonner";
  import favicon from "#lib/assets/favicon.svg";
  import { initLastSynced, initSidebarsState } from "#lib/context";
  import { IsHover } from "#lib/hooks/is-hover.svelte.js";
  import "./layout.css";

  const { children } = $props();

  const position = $state<ToasterProps["position"]>("top-center");
  let closeButton = $state<ToasterProps["closeButton"]>(true);
  let isHover = $state(new IsHover());

  const site = "https://mc-id.com";
  const image = `${site}/assets/images/MC-ID.png`;
  const defaultDescription =
    "Sign in to sites and apps with your Minecraft Java account, without sharing your password or Microsoft login. Free, open source and built on OpenID Connect.";

  // Public pages get their own title and get indexed; everything else (dashboard, password reset) stays out of search.
  const publicPages: Record<string, { title: string; description: string }> = {
    "/": { title: "MC-ID | Sign in with Minecraft", description: defaultDescription },
    "/login": {
      title: "Log in to MC-ID",
      description:
        "Log in or create an MC-ID account to link your Minecraft account and sign in to sites that use MC-ID."
    },
    "/compare": {
      title: "MC-ID vs Mc-Auth.com, Microsoft login and other Minecraft auth services",
      description:
        "How MC-ID compares to Mc-Auth.com, Microsoft login, MinecraftAuth.me, MCAuth and MinecraftID for verifying Minecraft Java accounts."
    }
  };
  const meta = $derived(publicPages[page.url.pathname]);
  const title = $derived(meta?.title ?? "MC-ID");
  const description = $derived(meta?.description ?? defaultDescription);
  const url = $derived(site + (page.url.pathname === "/" ? "" : page.url.pathname));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "MC-ID",
    url: site,
    description: defaultDescription,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    sameAs: ["https://github.com/Tonantzintla/MC-ID", "https://docs.mc-id.com"]
  } as const;

  setContext("isHover", isHover);
  initSidebarsState();
  initLastSynced();

  // A new version was deployed: load the next page fresh instead of mixing old client code with the new server.
  beforeNavigate(({ willUnload, to }) => {
    if (updated.current && !willUnload && to?.url) location.href = to.url.href;
  });
</script>

<svelte:window
  onresize={() => {
    if (window.innerWidth < 768) {
      closeButton = false;
    } else {
      closeButton = true;
    }
  }} />

<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

<SvelteSeo
  {title}
  {description}
  canonical={meta ? url : undefined}
  noindex={!meta}
  openGraph={{
    title,
    description,
    type: "website",
    url,
    site_name: "MC-ID",
    images: [{ url: image, alt: "MC-ID logo", width: 1024, height: 1024, type: "image/png" }]
  }}
  themeColor="#000000"
  twitter={{ title, description, image, imageAlt: "MC-ID logo", card: "summary", creator: "@DarthGigi" }}
  jsonLd={page.url.pathname === "/" ? jsonLd : undefined} />

<ModeWatcher defaultMode="dark" />

<Toaster theme={mode.current} {closeButton} {position} />

<Tooltip.Provider delayDuration={0}>
  {@render children?.()}
</Tooltip.Provider>
