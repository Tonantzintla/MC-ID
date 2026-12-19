<script lang="ts" module>
  const skinHashes = [
    "46acd06e8483b176e8ea39fc12fe105eb3a2a4970f5100057e9d84d4b60bdfa7",
    "6ac6ca262d67bcfb3dbc924ba8215a18195497c780058a5749de674217721892",
    "fece7017b1bb13926d1158864b283b8b930271f80a90482f174cca6a17e88236",
    "226c617fde5b1ba569aa08bd2cb6fd84c93337532a872b3eb7bf66bdd5b395f8",
    "7cb3ba52ddd5cc82c0b050c3f920f87da36add80165846f479079663805433db",
    "6c160fbd16adbc4bff2409e70180d911002aebcfa811eb6ec3d1040761aea6dd",
    "d5c4ee5ce20aed9e33e866c66caa37178606234b3721084bf01d13320fb2eb3f",
    "b66bc80f002b10371e2fa23de6f230dd5e2f3affc2e15786f65bc9be4c6eb71a",
    "eee522611005acf256dbd152e992c60c0bb7978cb0f3127807700e478ad97664"
  ] as const;

  export const randomSkin = () => skinHashes[Math.floor(Math.random() * skinHashes.length)];
</script>

<script lang="ts">
  import { IsInViewport } from "runed";
  import * as skinview3d from "skinview3d";
  import { untrack } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import { cn } from "#lib/utils";

  const { skin, zoom = 0.7, class: className }: { skin: string; zoom?: number; class?: string } = $props();

  const reducedMotion = new MediaQuery("prefers-reduced-motion: reduce");

  let container = $state<HTMLDivElement>(null!);
  let canvas = $state<HTMLCanvasElement>(null!);
  let viewer = $state<skinview3d.SkinViewer>();

  const inViewport = new IsInViewport(() => container, { rootMargin: "200px" });

  $effect(() => {
    const { width, height } = container.getBoundingClientRect();
    const v = new skinview3d.SkinViewer({
      canvas,
      width,
      height,
      skin: `https://nmsr.nickac.dev/skin/${untrack(() => skin)}`,
      animation: new skinview3d.IdleAnimation(),
      zoom,
      background: "#050505",
      panorama: "/assets/images/panorama.png"
    });
    v.controls.enableZoom = false;
    v.controls.enableDamping = true;
    // Lock vertical rotation so the player can only be spun around.
    v.controls.maxPolarAngle = -Math.PI / 2;
    v.controls.minPolarAngle = Math.PI / 2;
    viewer = v;

    const resize = new ResizeObserver(([entry]) => v.setSize(entry.contentRect.width, entry.contentRect.height));
    resize.observe(container);
    return () => {
      resize.disconnect();
      v.dispose();
      viewer = undefined;
    };
  });

  $effect(() => {
    if (!viewer) return;
    if (viewer.animation) viewer.animation.paused = reducedMotion.current;
    // Stop rendering while scrolled away to save GPU.
    viewer.renderPaused = !inViewport.current;
  });

  $effect(() => {
    void viewer?.loadSkin(`https://nmsr.nickac.dev/skin/${skin}`);
  });
</script>

<div bind:this={container} class={cn("relative overflow-hidden", className)}>
  {#if !viewer}
    <div class="absolute inset-0 animate-pulse bg-accent"></div>
  {/if}
  <canvas bind:this={canvas} class="absolute inset-0 size-full cursor-grab active:cursor-grabbing"></canvas>
</div>
