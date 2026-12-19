<script lang="ts" generics="TData extends RowData">
  import * as Table from "$ui/table";
  import { FlexRender } from "@tanstack/svelte-table";
  import type { ColumnDef, RowData, Table as TableType } from "@tanstack/svelte-table";
  import type { DataTableFeatures } from "./features";

  type DataTableProps<TData extends RowData> = {
    table: TableType<DataTableFeatures, TData>;
    columns: ColumnDef<DataTableFeatures, TData>[];
  };

  const { table, columns }: DataTableProps<TData> = $props();
</script>

<Table.Root>
  <Table.Header>
    {#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
      <Table.Row>
        {#each headerGroup.headers as header (header.id)}
          <Table.Head colspan={header.colSpan}>
            {#if !header.isPlaceholder}
              <FlexRender {header} />
            {/if}
          </Table.Head>
        {/each}
      </Table.Row>
    {/each}
  </Table.Header>
  <Table.Body>
    {#each table.getRowModel().rows as row (row.id)}
      <Table.Row data-state={row.getIsSelected() && "selected"}>
        {#each row.getVisibleCells() as cell (cell.id)}
          <Table.Cell>
            <FlexRender {cell} />
          </Table.Cell>
        {/each}
      </Table.Row>
    {:else}
      <Table.Row>
        <Table.Cell colspan={columns.length} class="h-24 text-center">No results.</Table.Cell>
      </Table.Row>
    {/each}
  </Table.Body>
</Table.Root>
