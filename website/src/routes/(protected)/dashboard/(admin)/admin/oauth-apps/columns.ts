import { resolve } from "$app/paths";
import DateTooltip from "$components/data-table/date-tooltip.svelte";
import type { DataTableFeatures } from "$components/data-table/features";
import MinecraftUser from "$components/data-table/minecraft-user.svelte";
import RowActions from "$components/data-table/row-actions.svelte";
import DataTableSortingButton from "$components/data-table/sorting-button.svelte";
import { renderComponent } from "@tanstack/svelte-table";
import type { ColumnDef } from "@tanstack/svelte-table";
import type { OauthClientType } from "./+page.server";

export const columns: ColumnDef<DataTableFeatures, OauthClientType>[] = [
  {
    id: "Client ID",
    accessorKey: "clientId",
    header: "Client ID"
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
    id: "Created",
    accessorKey: "createdAt",
    enableColumnFilter: false,
    header: ({ column }) => renderComponent(DataTableSortingButton, { column, datatype: "date" }),
    cell: ({ row }) => row.original.createdAt && renderComponent(DateTooltip, { date: row.original.createdAt })
  },
  {
    id: "Disabled",
    accessorFn: (row) => (row.disabled ? "Yes" : "No"),
    enableColumnFilter: false,
    filterFn: "arrHas"
  },
  {
    id: "Reports",
    accessorFn: (row) => row.oauthClientReports.length,
    enableColumnFilter: false,
    header: ({ column }) => renderComponent(DataTableSortingButton, { column, datatype: "number" }),
    cell: ({ row }) => {
      const reports = row.original.oauthClientReports;
      const parts = Object.entries(Object.groupBy(reports, (report) => report.status)).map(
        ([status, group]) => `${group.length} ${status.replace("_", " ")}`
      );
      return parts.length ? `${reports.length} (${parts.join(", ")})` : "0";
    }
  },
  {
    id: "actions",
    cell: ({ row: { original } }) =>
      renderComponent(RowActions, {
        href: resolve("/(protected)/dashboard/(admin)/admin/oauth-apps/[oauthAppID]", {
          oauthAppID: original.clientId
        }),
        noun: "OAuth app",
        id: original.clientId,
        idLabel: "Client ID"
      })
  }
];
