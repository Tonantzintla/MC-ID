<script lang="ts">
  import { Button } from "$ui/button";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import CircleX from "@lucide/svelte/icons/circle-x";
  import Fingerprint from "@lucide/svelte/icons/fingerprint";
  import Globe from "@lucide/svelte/icons/globe";
  import PackageX from "@lucide/svelte/icons/package-x";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import UserLock from "@lucide/svelte/icons/user-lock";
  import { scopes } from "#lib/scopes";

  const signIn = {
    title: "Universal Sign-In",
    icon: Globe,
    description: "Use your MC-ID to log in to any supported application, without having to open Minecraft."
  };
  const privacy = {
    title: "Privacy First",
    icon: Fingerprint,
    description: "You control your data. Apps only see what you explicitly allow them to see."
  };
  const secure = {
    title: "Secure by Design",
    icon: ShieldCheck,
    description:
      "Sites that use MC-ID never get your Microsoft login or your Minecraft session, so signing in with MC-ID can't get your account ratted."
  };

  // Mirrors the real consent screen: openid and profile are the default scopes for new apps.
  const consent = scopes
    .filter(({ value }) => value === "openid" || value === "profile" || value === "email")
    .map((scope) => ({ ...scope, granted: scope.value === "openid" || scope.value === "profile" }));

  // Verification is joining auth.mc-id.com in the normal game and reading a code (see docs headless-flow), so no
  // Microsoft credentials, session tokens or client mods are ever involved.
  const safeguards = [
    { icon: ShieldCheck, label: "MC-ID never asks for your Microsoft or Minecraft password" },
    { icon: UserLock, label: "Apps get an MC-ID login, never access to your Minecraft account" },
    { icon: PackageX, label: "Nothing to install" }
  ];
</script>

{#snippet text(feature: typeof signIn, big = false)}
  <feature.icon class="size-6 text-primary" aria-hidden="true" />
  <h3 class="mt-3 font-semibold {big ? 'text-2xl' : 'text-xl'}">{feature.title}</h3>
  <p class="mt-2 leading-relaxed text-muted-foreground">{feature.description}</p>
{/snippet}

<section id="users" class="py-12 md:py-24">
  <div class="mx-auto max-w-6xl px-6">
    <div class="mb-8 text-center md:mb-12">
      <p class="mb-3 text-sm font-medium text-muted-foreground">For Users</p>
      <h2 class="mb-3 text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">One Identity, Everywhere</h2>
      <p class="mx-auto max-w-2xl text-muted-foreground md:text-lg">
        Set up MC-ID once and forget about it. Log in across apps without opening Minecraft to verify yourself.
      </p>
    </div>

    <!-- The illustrations are decorative copies of real screens, so they are hidden and inert. -->
    <div class="grid gap-3 md:grid-cols-2 md:gap-4">
      <div class="grid items-center gap-6 rounded-xl border bg-card p-6 md:col-span-2 md:grid-cols-2 md:gap-12 md:p-8">
        <div>{@render text(signIn, true)}</div>
        <div aria-hidden="true" inert class="rounded-lg border bg-background p-4">
          <div class="h-2 w-24 rounded-full bg-muted"></div>
          <div class="mt-2 h-2 w-40 max-w-full rounded-full bg-muted"></div>
          <div
            class="mt-4 flex h-10 items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground">
            Sign in with MC-ID
          </div>
        </div>
      </div>

      <div class="flex flex-col justify-between gap-5 rounded-xl border bg-card p-6 md:p-8">
        <div>{@render text(privacy)}</div>
        <div aria-hidden="true" inert class="rounded-lg border bg-background p-4">
          <p class="text-sm">
            <span class="font-medium">An app</span>
            <span class="text-muted-foreground">wants to connect to your MC-ID account.</span>
          </p>
          <ul class="mt-3 space-y-2 text-sm">
            {#each consent as { value, consentDescription, granted } (value)}
              <li class="flex items-center gap-2 {granted ? '' : 'text-muted-foreground'}">
                {#if granted}
                  <CircleCheck class="size-4 shrink-0 text-primary" />
                {:else}
                  <CircleX class="size-4 shrink-0" />
                {/if}
                {consentDescription}
              </li>
            {/each}
          </ul>
          <div class="mt-4 grid grid-cols-2 gap-2">
            <Button variant="secondary" size="sm">Cancel</Button>
            <Button size="sm">Authorize</Button>
          </div>
        </div>
      </div>

      <div class="flex flex-col justify-between gap-5 rounded-xl border bg-card p-6 md:p-8">
        <div>{@render text(secure)}</div>
        <ul aria-hidden="true" inert class="divide-y rounded-lg border bg-background text-sm">
          {#each safeguards as { icon: Icon, label } (label)}
            <li class="flex items-center gap-3 p-3">
              <span class="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Icon class="size-4" />
              </span>
              <span class="flex-1">{label}</span>
              <CircleCheck class="size-4 shrink-0 text-primary" />
            </li>
          {/each}
        </ul>
      </div>
    </div>
  </div>
</section>
