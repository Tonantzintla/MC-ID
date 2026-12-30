<script lang="ts">
  import BookText from "@lucide/svelte/icons/book-text";
  import Info from "@lucide/svelte/icons/info";
  import Scale from "@lucide/svelte/icons/scale";
  import type { Snippet } from "svelte";
  import { safeExternalUrl } from "#lib/url";
  import InfoItem from "./info-item.svelte";

  const {
    app,
    notice
  }: {
    app: { description?: string; uri: string | null; policy: string | null; tos: string | null };
    /** Extra rows above the policy links. */
    notice?: Snippet;
  } = $props();

  const website = $derived(safeExternalUrl(app.uri));
  const policies = $derived(
    [
      { label: "privacy policy", href: safeExternalUrl(app.policy) },
      { label: "terms of service", href: safeExternalUrl(app.tos) }
    ].filter(({ href }) => href)
  );
</script>

{#snippet link(href: string | undefined, label: string)}
  <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- checked external URL, not a route -->
  <a {href} class="wrap-anywhere underline" target="_blank" rel="noopener noreferrer">{label}</a>
{/snippet}

{#if app.description || website}
  <div class="rounded-xl border p-4">
    {#if app.description}
      <InfoItem icon={BookText}>{app.description}</InfoItem>
    {/if}
    {#if website}
      <InfoItem icon={Info}>For more information about this app, visit {@render link(website, website)}</InfoItem>
    {/if}
  </div>
{/if}

<div class="rounded-xl border p-4">
  {@render notice?.()}
  <InfoItem icon={Scale}>
    {#if policies.length}
      Read the developer's
      {#each policies as { label, href }, index (label)}
        {index ? " and " : ""}{@render link(href, label)}
      {/each}.
    {:else}
      The developer has not published a privacy policy or terms of service.
    {/if}
  </InfoItem>
</div>
