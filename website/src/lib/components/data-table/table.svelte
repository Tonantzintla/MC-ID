<script lang="ts" module>
  export const yesNoOptions = [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ];
</script>

<script lang="ts" generics="TData extends RowData">
  import { Button } from "$ui/button";
  import { Input } from "$ui/input";
  import * as Select from "$ui/select";
  import * as Table from "$ui/table";
  import XIcon from "@lucide/svelte/icons/x";
  import { createTable, FlexRender } from "@tanstack/svelte-table";
  import type { ColumnDef, RowData } from "@tanstack/svelte-table";
  import DataTableFacetedFilter from "./faceted-filter.svelte";
  import { features, type DataTableFeatures } from "./features";
  import Pagination from "./pagination.svelte";
  import DataTableViewOptions from "./view-options.svelte";

  const {
    data,
    columns,
    columnVisibility,
    facets
  }: {
    data: TData[];
    columns: ColumnDef<DataTableFeatures, TData>[];
    columnVisibility: Record<string, boolean>;
    /** Checkbox filters: the options to offer per column id. */
    facets: Record<string, { label: string; value: string }[]>;
  } = $props();

  const table = createTable({
    features,
    get data() {
      return data;
    },
    get columns() {
      return columns;
    },
    get initialState() {
      return { columnVisibility };
    }
  });

  let filterColumn = $state("Name");
</script>

<div class="space-y-4">
  <div class="flex items-center justify-between gap-2">
    <div class="flex flex-1 flex-wrap items-center gap-2">
      <Input
        aria-label="Filter by {filterColumn}"
        placeholder="Filter by {filterColumn}"
        value={(table.getColumn(filterColumn)?.getFilterValue() as string | undefined) ?? ""}
        oninput={(e) => table.getColumn(filterColumn)?.setFilterValue(e.currentTarget.value)}
        class="w-37.5 lg:w-62.5" />

      <Select.Root
        type="single"
        value={filterColumn}
        onValueChange={(id) => {
          table.getColumn(filterColumn)?.setFilterValue(undefined);
          filterColumn = id;
        }}>
        <Select.Trigger class="w-45" aria-label="Filter column: {filterColumn}">{filterColumn}</Select.Trigger>
        <Select.Content>
          <Select.Group>
            <Select.Label>Filter Column</Select.Label>
            <Select.Separator />
            {#each table.getAllColumns().filter((col) => col.getCanFilter()) as column (column.id)}
              <Select.Item value={column.id}>{column.id}</Select.Item>
            {/each}
          </Select.Group>
        </Select.Content>
      </Select.Root>

      {#each Object.entries(facets) as [id, options] (id)}
        {@const column = table.getColumn(id)}
        {#if column}
          <DataTableFacetedFilter {column} {options} />
        {/if}
      {/each}

      {#if table.atoms.columnFilters.get().length > 0}
        <Button variant="ghost" size="sm" onclick={() => table.resetColumnFilters()}>
          Reset
          <XIcon />
        </Button>
      {/if}
    </div>
    <DataTableViewOptions {table} />
  </div>

  <div class="rounded-md border">
    <Table.Root>
      <Table.Header>
        {#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
          <Table.Row>
            {#each headerGroup.headers as header (header.id)}
              <Table.Head><FlexRender {header} /></Table.Head>
            {/each}
          </Table.Row>
        {/each}
      </Table.Header>
      <Table.Body>
        {#each table.getRowModel().rows as row (row.id)}
          <Table.Row>
            {#each row.getVisibleCells() as cell (cell.id)}
              <Table.Cell><FlexRender {cell} /></Table.Cell>
            {/each}
          </Table.Row>
        {:else}
          <Table.Row>
            <Table.Cell colspan={columns.length} class="h-24 text-center">No results.</Table.Cell>
          </Table.Row>
        {/each}
      </Table.Body>
    </Table.Root>
  </div>
  <Pagination {table} />
</div>
