import { resolve } from "$app/paths";
import DateTooltip from "$components/data-table/date-tooltip.svelte";
import type { DataTableFeatures } from "$components/data-table/features";
import MinecraftUser from "$components/data-table/minecraft-user.svelte";
import RowActions from "$components/data-table/row-actions.svelte";
import DataTableSortingButton from "$components/data-table/sorting-button.svelte";
import { renderComponent } from "@tanstack/svelte-table";
import type { ColumnDef } from "@tanstack/svelte-table";
import { formatDuration, intervalToDuration } from "date-fns";
import type { ApiKeyType } from "./+page.server";

export const columns: ColumnDef<DataTableFeatures, ApiKeyType>[] = [
  {
    id: "ID",
    accessorKey: "id",
    header: "ID"
  },
  {
    id: "Name",
    accessorKey: "name",
    header: ({ column }) => renderComponent(DataTableSortingButton, { column }),
    enableHiding: false
  },
  {
    id: "Owner",
    accessorFn: ({ minecraftAccount }) => minecraftAccount && `${minecraftAccount.username} ${minecraftAccount.uuid}`,
    filterFn: "includesString",
    enableHiding: false,
    header: ({ column }) => renderComponent(DataTableSortingButton, { column }),
    cell: ({ row }) => renderComponent(MinecraftUser, { minecraftAccount: row.original.minecraftAccount })
  },
  {
    id: "Request Count",
    accessorKey: "requestCount",
    enableColumnFilter: false,
    header: ({ column }) => renderComponent(DataTableSortingButton, { column, datatype: "number" })
  },
  {
    id: "Limited",
    accessorFn: (row) => (row.refillAmount === null ? "No" : "Yes"),
    enableColumnFilter: false,
    filterFn: "arrHas"
  },
  {
    id: "Time Window",
    accessorKey: "refillInterval",
    enableColumnFilter: false,
    header: ({ column }) => renderComponent(DataTableSortingButton, { column, datatype: "number" }),
    cell: ({ row }) => formatDuration(intervalToDuration({ start: 0, end: row.original.refillInterval ?? 0 }))
  },
  {
    id: "Requests per Window",
    accessorKey: "refillAmount",
    enableColumnFilter: false,
    header: ({ column }) => renderComponent(DataTableSortingButton, { column, datatype: "number" })
  },
  {
    id: "Created",
    accessorKey: "createdAt",
    enableColumnFilter: false,
    header: ({ column }) => renderComponent(DataTableSortingButton, { column, datatype: "date" }),
    cell: ({ row }) => renderComponent(DateTooltip, { date: row.original.createdAt })
  },
  {
    id: "Enabled",
    accessorFn: (row) => (row.enabled ? "Yes" : "No"),
    enableColumnFilter: false,
    filterFn: "arrHas"
  },
  {
    id: "actions",
    cell: ({ row: { original } }) =>
      renderComponent(RowActions, {
        href: resolve("/(protected)/dashboard/(admin)/admin/api-keys/[apiKeyID]", { apiKeyID: original.id }),
        noun: "API key",
        id: original.id,
        idLabel: "API key ID"
      })
  }
];
