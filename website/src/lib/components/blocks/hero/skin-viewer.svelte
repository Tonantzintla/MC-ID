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
  import type { SkinViewer } from "skinview3d";
  import { onMount } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import { cn } from "#lib/utils";

  const {
    skin,
    nameTag,
    zoom = 0.7,
    class: className
  }: {
    /** A player UUID or a skin hash. */
    skin: string;
    nameTag?: string;
    zoom?: number;
    class?: string;
  } = $props();

  const reducedMotion = new MediaQuery("prefers-reduced-motion: reduce");

  let container = $state<HTMLDivElement>();
  let canvas = $state<HTMLCanvasElement>();
  let skinview3d = $state.raw<typeof import("skinview3d")>();
  let viewer = $state.raw<SkinViewer>();
  let failed = $state(false);

  // Derived, so a page refresh that brings the same strings does not rebuild the viewer.
  const skinUrl = $derived(`https://nmsr.nickac.dev/skin/${skin}`);
  const name = $derived(nameTag);

  const inViewport = new IsInViewport(() => container, { rootMargin: "200px" });

  function fail(error: unknown) {
    console.error("Could not start the skin viewer:", error);
    failed = true;
  }

  onMount(() => {
    // three.js is large, so it loads after the page.
    import("skinview3d").then((module) => (skinview3d = module), fail);
  });

  $effect(() => {
    if (!skinview3d || !container || !canvas) return;

    let v: SkinViewer;
    try {
      v = new skinview3d.SkinViewer({
        canvas,
        width: container.clientWidth,
        height: container.clientHeight,
        skin: skinUrl,
        nameTag: name ? new skinview3d.NameTagObject(name, { font: "3rem Minecraft" }) : undefined,
        animation: new skinview3d.IdleAnimation(),
        zoom,
        background: "#050505",
        panorama: "/assets/images/panorama.webp"
      });
    } catch (error) {
      // Thrown when the browser has no WebGL.
      fail(error);
      return;
    }
    v.controls.enableZoom = false;
    v.controls.enableDamping = true;
    // Lock vertical rotation so the player can only be spun around.
    v.controls.minPolarAngle = Math.PI / 2;
    v.controls.maxPolarAngle = Math.PI / 2;
    // OrbitControls blocks all touch scrolling on the canvas.
    canvas.style.touchAction = "pan-y";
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
</script>

<div bind:this={container} class={cn("relative overflow-hidden", className)}>
  {#if failed}
    <img src="https://nmsr.nickac.dev/fullbody/{skin}" alt="" class="absolute inset-0 size-full object-contain py-6" />
  {:else}
    <canvas bind:this={canvas} class="absolute inset-0 size-full cursor-grab active:cursor-grabbing"></canvas>
  {/if}
</div>
