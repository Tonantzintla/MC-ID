<script lang="ts" generics="TData extends RowData, TValue extends CellData">
  import { Badge } from "$ui/badge";
  import { Button } from "$ui/button";
  import * as Command from "$ui/command";
  import * as Popover from "$ui/popover";
  import { Separator } from "$ui/separator";
  import CheckIcon from "@lucide/svelte/icons/check";
  import CirclePlusIcon from "@lucide/svelte/icons/circle-plus";
  import type { CellData, Column, RowData } from "@tanstack/svelte-table";
  import { cn } from "#lib/utils";
  import type { DataTableFeatures } from "./features";

  const {
    column,
    options
  }: {
    column: Column<DataTableFeatures, TData, TValue>;
    options: { label: string; value: string }[];
  } = $props();

  const facets = $derived(column.getFacetedUniqueValues());
  const selectedValues = $derived((column.getFilterValue() as string[] | undefined) ?? []);
</script>

<Popover.Root>
  <Popover.Trigger>
    {#snippet child({ props })}
      <Button {...props} variant="outline" size="sm" class="border-dashed">
        <CirclePlusIcon />
        {column.id}
        {#if selectedValues.length > 0}
          <Separator orientation="vertical" class="mx-2 h-4" />
          <Badge variant="secondary" class="rounded-sm px-1 font-normal lg:hidden">{selectedValues.length}</Badge>
          <div class="hidden space-x-1 lg:flex">
            {#if selectedValues.length > 2}
              <Badge variant="secondary" class="rounded-sm px-1 font-normal">{selectedValues.length} selected</Badge>
            {:else}
              {#each options.filter((opt) => selectedValues.includes(opt.value)) as option (option.value)}
                <Badge variant="secondary" class="rounded-sm px-1 font-normal">{option.label}</Badge>
              {/each}
            {/if}
          </div>
        {/if}
      </Button>
    {/snippet}
  </Popover.Trigger>
  <Popover.Content class="w-50 p-0" align="start">
    <Command.Root>
      <Command.Input placeholder={column.id} />
      <Command.List>
        <Command.Empty>No results found.</Command.Empty>
        <Command.Group>
          {#each options as option (option.value)}
            {@const isSelected = selectedValues.includes(option.value)}
            <Command.Item
              onSelect={() =>
                column.setFilterValue(
                  isSelected
                    ? selectedValues.filter((value) => value !== option.value)
                    : [...selectedValues, option.value]
                )}>
              <div
                class={cn(
                  "me-2 flex size-4 items-center justify-center rounded-sm border border-primary",
                  isSelected ? "bg-primary text-primary-foreground" : "opacity-50 [&_svg]:invisible"
                )}>
                <CheckIcon class="size-4" />
              </div>
              <span>{option.label}</span>
              {#if facets.get(option.value)}
                <span class="ms-auto flex size-4 items-center justify-center font-mono text-xs">
                  {facets.get(option.value)}
                </span>
              {/if}
            </Command.Item>
          {/each}
        </Command.Group>
        {#if selectedValues.length > 0}
          <Command.Separator />
          <Command.Group>
            <Command.Item onSelect={() => column.setFilterValue(undefined)} class="justify-center text-center">
              Clear filters
            </Command.Item>
          </Command.Group>
        {/if}
      </Command.List>
    </Command.Root>
  </Popover.Content>
</Popover.Root>
