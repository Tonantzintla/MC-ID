<script lang="ts">
  import { Badge } from "$ui/badge";
  import { Button } from "$ui/button";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import { displayUrl, servicesUsingMCID } from "#lib/constants/used-by";
  import AppFormMock from "./developers/app-form-mock.svelte";
  import CodeWindow from "./developers/code-window.svelte";
  import SignInMock from "./developers/sign-in-mock.svelte";
  import { steps } from "./developers/steps";

  const panels = [AppFormMock, CodeWindow, SignInMock];
  let active = $state(0);

  // Marks a step active once it crosses the middle of the viewport.
  function track(node: HTMLElement, index: number) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) active = index;
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    observer.observe(node);
    return { destroy: () => observer.disconnect() };
  }
</script>

<section id="developers" class="bg-muted/30 py-16 md:py-24">
  <div class="mx-auto max-w-6xl px-6">
    <div class="max-w-2xl">
      <Badge variant="secondary">For Developers</Badge>
      <h2 class="mt-4 text-3xl font-bold tracking-tight lg:text-4xl">Add Minecraft sign-in in three steps</h2>
      <div class="mt-8 flex flex-wrap gap-4">
        <Button href="https://docs.mc-id.com" size="lg">Read the Docs <ArrowRight /></Button>
        <Button href="https://mc-id.com/api" variant="outline" size="lg">API Reference</Button>
      </div>
    </div>

    <div class="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
      <ol class="min-w-0 space-y-12 lg:space-y-0">
        {#each steps as { title, body }, i (title)}
          {@const Panel = panels[i]}
          <li use:track={i} class="flex gap-5 lg:min-h-96 lg:items-center">
            <span
              class="flex size-8 flex-none items-center justify-center rounded-full border bg-background font-mono text-sm font-semibold transition-colors duration-200 ease-out motion-reduce:transition-none {active ===
              i
                ? 'border-primary bg-primary text-primary-foreground'
                : ''}">
              {i + 1}
            </span>
            <div
              class="min-w-0 flex-1 transition-opacity duration-200 ease-out motion-reduce:transition-none lg:opacity-40 {active ===
              i
                ? 'lg:opacity-100'
                : ''}">
              <h3 class="text-xl font-semibold">{title}</h3>
              <p class="mt-2 text-muted-foreground">{body}</p>
              <!-- On small screens the panel sits under its step instead of in the sticky column. -->
              <div class="mt-6 lg:hidden"><Panel /></div>
            </div>
          </li>
        {/each}
      </ol>

      <div class="hidden min-w-0 lg:block">
        <div class="sticky top-1/4">
          {#each panels as Panel, i (i)}
            <div
              class="transition-opacity duration-200 ease-out motion-reduce:transition-none {active === i
                ? 'opacity-100'
                : 'pointer-events-none absolute inset-x-0 top-0 opacity-0'}"
              aria-hidden={active !== i}>
              <Panel />
            </div>
          {/each}
        </div>
      </div>
    </div>
  </div>
</section>
<section class="bg-background py-16 md:py-24">
  <div class="mx-auto max-w-5xl px-6">
    <h2 class="text-center text-3xl font-bold tracking-tight lg:text-4xl">MC-ID is already being used by</h2>
    <ul class="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-4">
      {#each servicesUsingMCID as { src, name, link } (link)}
        <li class="bg-background">
          <a
            href={link}
            target="_blank"
            rel="noopener"
            class="group relative flex h-full cursor-pointer flex-col items-center gap-3 px-4 py-8 transition-colors duration-150 ease-out outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
            <img {src} alt="" class="size-16 object-contain" />
            <span class="text-lg font-medium tracking-tight">{name}</span>
            <!-- Let long addresses wrap after a slash instead of mid-word. -->
            <span class="text-center text-sm text-muted-foreground">
              {#each displayUrl(link).split(/(?=\/)/) as part, i (i)}{part}<wbr />{/each}
            </span>
            <ArrowUpRight
              aria-hidden="true"
              class="absolute top-3 right-3 size-4 text-muted-foreground opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100" />
          </a>
        </li>
      {/each}
    </ul>
  </div>
</section>
