<script lang="ts">
  import { Button } from "$ui/button";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import SkinViewer, { randomSkin } from "./skin-viewer.svelte";

  const skin = randomSkin();
</script>

<section class="relative isolate overflow-hidden md:h-dvh md:min-h-128">
  <div class="viewer-fade h-112 md:absolute md:inset-x-0 md:top-0 md:-z-10 md:h-3/4">
    <SkinViewer {skin} zoom={0.6} class="size-full" />
  </div>
  <!-- Scrim so the fixed header stays readable over the bright panorama. -->
  <div class="header-scrim pointer-events-none absolute inset-x-0 top-0 h-40 md:h-56"></div>

  <div class="flex flex-col items-center px-6 pb-28 text-center md:pointer-events-none md:h-full md:justify-end">
    <h1 class="text-5xl font-black text-balance md:text-7xl">Sign in with Minecraft</h1>
    <p class="mt-4 max-w-xl text-lg text-balance">
      Prove you own your Minecraft account by joining a server and typing a code. Sites that use
      <span class="whitespace-nowrap">MC-ID</span> never see your password or your Microsoft login.
    </p>
    <div class="mt-8 flex flex-col items-center gap-2 sm:flex-row md:pointer-events-auto">
      <Button href="/login?tab=sign-up" size="lg">Create your account</Button>
      <Button href="#developers" size="lg" variant="outline">Add it to your app</Button>
    </div>
  </div>

  <!-- Hidden on phones: the hero is taller than the screen there, so the cue would sit below the fold. -->
  <a
    href="#users"
    aria-label="Scroll to the next section"
    class="scroll-cue absolute inset-x-0 bottom-3 mx-auto hidden size-11 items-center justify-center rounded-full border bg-background/60 text-foreground backdrop-blur-sm transition-colors hover:bg-accent active:scale-95 md:flex">
    <ChevronDown class="size-5" />
  </a>
</section>

<style>
  /* Eased stops instead of a linear ramp, so neither fade shows a visible band edge. */
  .viewer-fade {
    mask-image: linear-gradient(
      to bottom,
      #000 0%,
      #000 30%,
      rgb(0 0 0 / 0.96) 40%,
      rgb(0 0 0 / 0.86) 50%,
      rgb(0 0 0 / 0.7) 60%,
      rgb(0 0 0 / 0.5) 70%,
      rgb(0 0 0 / 0.3) 80%,
      rgb(0 0 0 / 0.13) 90%,
      rgb(0 0 0 / 0.03) 96%,
      transparent 100%
    );
  }

  /* Three bobs after load, then still: enough to catch the eye without moving forever. */
  @media (prefers-reduced-motion: no-preference) {
    .scroll-cue {
      animation: bob 1.6s ease-in-out 1s 3;
    }
  }
  @keyframes bob {
    50% {
      translate: 0 6px;
    }
  }

  .header-scrim {
    background: linear-gradient(
      to bottom,
      color-mix(in oklab, var(--background) 92%, transparent) 0%,
      color-mix(in oklab, var(--background) 80%, transparent) 20%,
      color-mix(in oklab, var(--background) 60%, transparent) 40%,
      color-mix(in oklab, var(--background) 38%, transparent) 60%,
      color-mix(in oklab, var(--background) 18%, transparent) 78%,
      color-mix(in oklab, var(--background) 5%, transparent) 92%,
      transparent 100%
    );
  }
</style>
