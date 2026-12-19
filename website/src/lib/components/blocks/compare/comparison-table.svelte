<script lang="ts">
  import Verdict from "$components/blocks/compare/verdict.svelte";
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import { features as allFeatures, providers, type Feature } from "#lib/constants/comparison";
  import ProviderSelect from "./provider-select.svelte";

  let { features = allFeatures }: { features?: Feature[] } = $props();

  // MC-ID and the two options people weigh it against most stay visible; the rest share one switchable column.
  const pinned = providers.slice(0, 3);
  const others = providers.slice(3);
  let otherId = $state(others[0].id);
  const columns = $derived([...pinned, others.find((p) => p.id === otherId) ?? others[0]]);
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- external links -->
<div class="overflow-x-auto rounded-xl border">
  <table class="w-full min-w-3xl table-fixed border-separate border-spacing-0 text-sm">
    <colgroup>
      <col class="w-36 sm:w-56 lg:w-64" />
    </colgroup>
    <thead>
      <tr>
        <th scope="col" class="sticky left-0 z-10 border-r bg-background p-4 text-left font-medium">
          <span class="sr-only">Feature</span>
        </th>
        {#each pinned as provider (provider.id)}
          <th scope="col" class="p-4 text-left align-bottom font-semibold {provider.id === 'mc-id' ? 'bg-muted' : ''}">
            {#if provider.id === "mc-id"}
              {provider.name}
            {:else}
              <a
                href={provider.url}
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                {provider.name}<ArrowUpRight aria-hidden="true" class="size-3.5 flex-none text-muted-foreground" />
              </a>
            {/if}
          </th>
        {/each}
        <th scope="col" class="p-4 text-left align-bottom">
          <ProviderSelect options={others} bind:value={otherId} />
        </th>
      </tr>
    </thead>
    <tbody>
      {#each features as feature (feature.label)}
        <tr>
          <th
            scope="row"
            class="sticky left-0 z-10 border-t border-r bg-background p-4 text-left align-top font-medium">
            {feature.label}
          </th>
          {#each columns as provider (provider.id)}
            <td class="border-t p-4 align-top {provider.id === 'mc-id' ? 'bg-muted' : ''}">
              <Verdict value={feature.values[provider.id]} goodWhen={feature.goodWhen} />
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
