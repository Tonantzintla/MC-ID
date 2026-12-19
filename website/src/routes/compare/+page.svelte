<script lang="ts">
  import ComparisonTable from "$components/blocks/compare/comparison-table.svelte";
  import Header from "$components/header.svelte";
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import SvelteSeo from "svelte-seo";
  import { otherProjects, providers, shortcomings } from "#lib/constants/comparison";
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- external links -->
<SvelteSeo
  title="MC-ID compared | Minecraft account verification"
  description="How MC-ID compares to Mc-Auth.com, Microsoft login, MinecraftAuth.me, MCAuth and MinecraftID." />

<Header />

<main class="pt-32 pb-16 md:pb-24">
  <div class="mx-auto max-w-6xl px-6">
    <h1 class="mt-4 text-4xl font-bold tracking-tight text-balance lg:text-5xl">
      How <span class="whitespace-nowrap">MC-ID</span> compares
    </h1>
    <p class="mt-4 max-w-2xl text-lg text-pretty text-muted-foreground">
      These are all the services we could find that check whether someone owns a Minecraft Java account. We went through
      their docs, source code and live endpoints in December 2026. If something here is out of date,
      <a
        href="https://github.com/Tonantzintla/MC-ID/issues"
        target="_blank"
        rel="noopener"
        class="text-foreground underline underline-offset-4">
        let us know on GitHub
      </a>.
    </p>

    <div class="mt-10">
      <ComparisonTable />
    </div>

    <div class="mt-16 grid gap-12 lg:grid-cols-2">
      {#each providers.filter((p) => p.points.length) as provider (provider.id)}
        <section aria-labelledby="about-{provider.id}">
          <h2 id="about-{provider.id}" class="text-2xl font-semibold tracking-tight">
            <a
              href={provider.url}
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
              {provider.name}<ArrowUpRight aria-hidden="true" class="size-5 text-muted-foreground" />
            </a>
          </h2>
          <p class="mt-2 text-pretty text-muted-foreground">{provider.summary}</p>
          <ul class="mt-4 list-disc space-y-2 pl-5 text-pretty marker:text-muted-foreground">
            {#each provider.points as point (point.text)}
              <li>
                {point.text}
                {#if point.source}
                  <a
                    href={point.source.href}
                    target="_blank"
                    rel="noopener"
                    class="whitespace-nowrap text-muted-foreground underline underline-offset-4 hover:text-foreground">
                    {point.source.label}
                  </a>
                {/if}
              </li>
            {/each}
          </ul>
        </section>
      {/each}
    </div>

    <div class="mt-16 grid gap-12 lg:grid-cols-2">
      <section aria-labelledby="shortcomings">
        <h2 id="shortcomings" class="text-2xl font-semibold tracking-tight">Where MC-ID falls short</h2>
        <ul class="mt-4 list-disc space-y-2 pl-5 text-pretty marker:text-muted-foreground">
          {#each shortcomings as item (item)}
            <li>{item}</li>
          {/each}
        </ul>
      </section>
      <section aria-labelledby="others">
        <h2 id="others" class="text-2xl font-semibold tracking-tight">Other projects</h2>
        <ul class="mt-4 space-y-3">
          {#each otherProjects as project (project.href)}
            <li>
              <a
                href={project.href}
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline">
                {project.name}<ArrowUpRight aria-hidden="true" class="size-3.5 text-muted-foreground" />
              </a>
              <p class="text-pretty text-muted-foreground">{project.note}</p>
            </li>
          {/each}
        </ul>
        <p class="mt-4 text-sm text-muted-foreground">mc-oauth.com, mc-oauth.net and mcverify.de have shut down.</p>
      </section>
    </div>
  </div>
</main>
