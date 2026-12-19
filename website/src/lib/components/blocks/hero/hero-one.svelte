<script lang="ts">
  import { Button } from "$ui/button";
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
    <h1 class="text-6xl font-black md:text-7xl">MC-ID</h1>
    <p class="mt-4 max-w-xl text-lg text-balance">
      Most secure way to login with your Minecraft account, built with users and developers in mind.
    </p>
    <div class="mt-8 flex flex-col items-center gap-2 sm:flex-row md:pointer-events-auto">
      <Button href="/dashboard" size="lg">Get Started</Button>
      <Button href="#developers" size="lg" variant="outline">For Developers</Button>
    </div>
  </div>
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
