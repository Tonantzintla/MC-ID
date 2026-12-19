<script lang="ts">
  import * as DropdownMenu from "$ui/dropdown-menu";
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import ChevronsUpDown from "@lucide/svelte/icons/chevrons-up-down";
  import type { Provider } from "#lib/constants/comparison";

  let { options, value = $bindable() }: { options: Provider[]; value: string } = $props();

  const current = $derived(options.find((p) => p.id === value) ?? options[0]);
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- external links -->
<span class="mb-1 block text-xs font-normal text-muted-foreground">Compare with</span>
<span class="inline-flex items-center gap-1">
  <DropdownMenu.Root>
    <DropdownMenu.Trigger>
      {#snippet child({ props })}
        <button
          {...props}
          type="button"
          aria-label="{current.name}, switch service"
          class="-mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30 data-[state=open]:bg-muted">
          {current.name}
          <ChevronsUpDown aria-hidden="true" class="size-3.5 flex-none text-muted-foreground" />
        </button>
      {/snippet}
    </DropdownMenu.Trigger>
    <DropdownMenu.Content align="start">
      <DropdownMenu.RadioGroup bind:value>
        {#each options as p (p.id)}
          <DropdownMenu.RadioItem value={p.id} closeOnSelect>{p.name}</DropdownMenu.RadioItem>
        {/each}
      </DropdownMenu.RadioGroup>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
  <a
    href={current.url}
    target="_blank"
    rel="noopener"
    aria-label="Open {current.name} in a new tab"
    class="rounded-sm text-muted-foreground hover:text-foreground">
    <ArrowUpRight aria-hidden="true" class="size-3.5" />
  </a>
</span>
