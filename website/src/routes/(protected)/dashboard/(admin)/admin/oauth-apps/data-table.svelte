<script lang="ts" generics="TData extends RowData">
  import { features, type DataTableFeatures } from "$components/data-table/features";
  import Pagination from "$components/data-table/pagination.svelte";
  import Table from "$components/data-table/table.svelte";
  import { createTable } from "@tanstack/svelte-table";
  import type { ColumnDef, RowData } from "@tanstack/svelte-table";
  import DataTableToolbar from "./data-table-toolbar.svelte";

  type DataTableProps<TData extends RowData> = {
    columns: ColumnDef<DataTableFeatures, TData>[];
    data: TData[];
  };

  const { data, columns }: DataTableProps<TData> = $props();

  const table = createTable({
    features,
    get data() {
      return data;
    },
    get columns() {
      return columns;
    },
    enableRowSelection: true,
    initialState: {
      columnVisibility: { ID: false, Disabled: false }
    }
  });
</script>

<div class="space-y-4">
  <DataTableToolbar {table} />
  <div class="rounded-md border">
    <Table {table} {columns} />
  </div>
  <Pagination {table} />
</div>
