<script lang="ts" generics="TData extends RowData">
  import { Button } from "$ui/button";
  import * as Select from "$ui/select";
  import ChevronLeftIcon from "@lucide/svelte/icons/chevron-left";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import ChevronsLeftIcon from "@lucide/svelte/icons/chevrons-left";
  import ChevronsRightIcon from "@lucide/svelte/icons/chevrons-right";
  import type { RowData, Table as TableType } from "@tanstack/svelte-table";
  import type { DataTableFeatures } from "./features";

  const { table }: { table: TableType<DataTableFeatures, TData> } = $props();
</script>

<div class="flex items-center justify-between px-2">
  <div class="flex-1 text-sm text-muted-foreground">
    {table.getFilteredSelectedRowModel().rows.length} of
    {table.getFilteredRowModel().rows.length} row(s) selected.
  </div>
  <div class="flex items-center space-x-6 lg:space-x-8">
    <div class="flex items-center space-x-2">
      <p class="text-sm font-medium">Rows per page</p>
      <Select.Root
        allowDeselect={false}
        type="single"
        value={`${table.atoms.pagination.get().pageSize}`}
        onValueChange={(value) => {
          table.setPageSize(Number(value));
        }}>
        <Select.Trigger class="w-17.5">
          {String(table.atoms.pagination.get().pageSize)}
        </Select.Trigger>
        <Select.Content side="top">
          {#each [10, 20, 30, 40, 50] as pageSize (pageSize)}
            <Select.Item value={`${pageSize}`}>
              {pageSize}
            </Select.Item>
          {/each}
        </Select.Content>
      </Select.Root>
    </div>
    <div class="flex w-25 items-center justify-center text-sm font-medium">
      Page {table.atoms.pagination.get().pageIndex + 1} of
      {table.getPageCount()}
    </div>
    <div class="flex items-center space-x-2">
      <Button
        variant="outline"
        size="icon"
        class="hidden w-auto lg:flex"
        onclick={() => table.setPageIndex(0)}
        disabled={!table.getCanPreviousPage()}>
        <span class="sr-only">Go to first page</span>
        <ChevronsLeftIcon />
      </Button>
      <Button
        variant="outline"
        size="icon"
        class="w-auto"
        onclick={() => table.previousPage()}
        disabled={!table.getCanPreviousPage()}>
        <span class="sr-only">Go to previous page</span>
        <ChevronLeftIcon />
      </Button>
      <Button
        variant="outline"
        size="icon"
        class="w-auto"
        onclick={() => table.nextPage()}
        disabled={!table.getCanNextPage()}>
        <span class="sr-only">Go to next page</span>
        <ChevronRightIcon />
      </Button>
      <Button
        variant="outline"
        size="icon"
        class="hidden w-auto lg:flex"
        onclick={() => table.setPageIndex(table.getPageCount() - 1)}
        disabled={!table.getCanNextPage()}>
        <span class="sr-only">Go to last page</span>
        <ChevronsRightIcon />
      </Button>
    </div>
  </div>
</div>
