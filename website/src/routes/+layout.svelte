<script lang="ts">
  import { beforeNavigate } from "$app/navigation";
  import { page, updated } from "$app/state";
  import * as Tooltip from "$ui/tooltip";
  import { ModeWatcher, mode } from "mode-watcher";
  import SvelteSeo from "svelte-seo";
  import { Toaster } from "svelte-sonner";
  import { IsMobile } from "#lib/hooks/is-mobile.svelte.js";
  import "./layout.css";

  const { children } = $props();

  const isMobile = new IsMobile();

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

  const privateTitles: Record<string, string> = {
    "/login/forgot-password": "Forgot password",
    "/login/reset-password": "Reset password",
    "/(protected)/dashboard/(profile)": "Dashboard",
    "/(protected)/dashboard/(profile)/connections": "Connections",
    "/(protected)/dashboard/(profile)/connections/discord": "Discord connection",
    "/(protected)/dashboard/(profile)/connections/minecraft": "Minecraft accounts",
    "/(protected)/dashboard/(profile)/settings/privacy": "Privacy settings",
    "/(protected)/dashboard/(profile)/settings/profile": "Profile settings",
    "/(protected)/dashboard/(profile)/settings/security": "Security settings",
    "/(protected)/dashboard/developer": "Developer Dashboard",
    "/(protected)/dashboard/developer/apps": "Your apps",
    "/(protected)/dashboard/developer/apps/[id]": "Edit app",
    "/(protected)/dashboard/developer/keys": "Your API keys",
    "/(protected)/dashboard/oauth/authorize": "Authorize app",
    "/(protected)/dashboard/(admin)/admin/api-keys": "All API keys",
    "/(protected)/dashboard/(admin)/admin/api-keys/[apiKeyID]": "API key details",
    "/(protected)/dashboard/(admin)/admin/oauth-apps": "All OAuth apps",
    "/(protected)/dashboard/(admin)/admin/oauth-apps/[oauthAppID]": "OAuth app details",
    "/(protected)/dashboard/(admin)/admin/users": "All users",
    "/(protected)/dashboard/(admin)/admin/users/[userID]": "User details"
  };

  // Not page.error: SvelteKit also sets that when only a <svelte:boundary> inside a working page failed.
  const meta = $derived(publicPages[page.url.pathname]);
  const privateTitle = $derived(page.route.id === null ? "Page not found" : privateTitles[page.route.id]);
  const title = $derived(meta?.title ?? (privateTitle ? `${privateTitle} | MC-ID` : "MC-ID"));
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

  // A new version was deployed: load the next page fresh instead of mixing old client code with the new server.
  beforeNavigate(({ willUnload, to }) => {
    if (updated.current && !willUnload && to?.url) location.href = to.url.href;
  });
</script>

<svelte:head>
  <!-- SvelteSeo only writes og:image:url, which some link previews do not read. -->
  <meta property="og:image" content={image} />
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

<ModeWatcher defaultMode="dark" disableHeadScriptInjection />

<Toaster theme={mode.current} closeButton={!isMobile.current} position="top-center" />

<Tooltip.Provider delayDuration={0}>
  {@render children?.()}
</Tooltip.Provider>
