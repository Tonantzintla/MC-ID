<script lang="ts" generics="TData extends RowData">
  import { DataTableFacetedFilter, DataTableViewOptions, booleanOptions } from "$components/data-table";
  import type { DataTableFeatures } from "$components/data-table/features";
  import { Button } from "$ui/button";
  import { Input } from "$ui/input";
  import * as Select from "$ui/select";
  import XIcon from "@lucide/svelte/icons/x";
  import type { RowData, Table } from "@tanstack/svelte-table";

  const { table }: { table: Table<DataTableFeatures, TData> } = $props();

  let filterColumn: string = $state("Name");
  const isFiltered = $derived(table.atoms.columnFilters.get().length > 0);
  const disabledCol = $derived(table.getColumn("Disabled"));
</script>

<div class="flex items-center justify-between gap-2">
  <div class="flex flex-1 items-center space-x-2">
    <Input
      placeholder="Filter by {filterColumn.toLowerCase()}"
      value={(table.getColumn(filterColumn)?.getFilterValue() as string) ?? ""}
      oninput={(e) => {
        table.getColumn(filterColumn)?.setFilterValue(e.currentTarget.value);
      }}
      onchange={(e) => {
        table.getColumn(filterColumn)?.setFilterValue(e.currentTarget.value);
      }}
      class="w-37.5 lg:w-62.5" />

    <Select.Root type="single" bind:value={filterColumn}>
      <Select.Trigger class="w-45">
        <span class="capitalize">{filterColumn}</span>
      </Select.Trigger>
      <Select.Content>
        <Select.Group>
          <Select.Label>Filter Column</Select.Label>
          <Select.Separator />
          {#each table
            .getAllColumns()
            .filter((col) => typeof col.accessorFn !== "undefined" && col.getCanFilter()) as column (column.id)}
            <Select.Item value={column.id}>
              <span class="capitalize">{column.id}</span>
            </Select.Item>
          {/each}
        </Select.Group>
      </Select.Content>
    </Select.Root>

    {#if disabledCol}
      <DataTableFacetedFilter column={disabledCol} title="Disabled" options={booleanOptions} />
    {/if}

    {#if isFiltered}
      <Button variant="ghost" onclick={() => table.resetColumnFilters()} size="icon" class="h-8 w-auto">
        <span class="flex items-center gap-1.5 px-2 lg:px-3">
          Reset
          <XIcon />
        </span>
      </Button>
    {/if}
  </div>
  <DataTableViewOptions {table} />
</div>
