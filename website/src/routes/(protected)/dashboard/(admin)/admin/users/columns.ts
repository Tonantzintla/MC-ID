import { resolve } from "$app/paths";
import DateTooltip from "$components/data-table/date-tooltip.svelte";
import type { DataTableFeatures } from "$components/data-table/features";
import RowActions from "$components/data-table/row-actions.svelte";
import DataTableSortingButton from "$components/data-table/sorting-button.svelte";
import { renderComponent, renderSnippet } from "@tanstack/svelte-table";
import type { ColumnDef } from "@tanstack/svelte-table";
import type { UserWithRole } from "better-auth/plugins";
import { parseRoles } from "#lib/roles";
import { rolesSnippet } from "./snippets.svelte";

export const columns: ColumnDef<DataTableFeatures, UserWithRole>[] = [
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
    id: "Email",
    accessorKey: "email",
    header: ({ column }) => renderComponent(DataTableSortingButton, { column })
  },
  {
    id: "Email Verified",
    accessorFn: (row) => (row.emailVerified ? "Yes" : "No"),
    enableColumnFilter: false,
    filterFn: "arrHas"
  },
  {
    id: "Banned",
    accessorFn: (row) => (row.banned ? "Yes" : "No"),
    enableColumnFilter: false,
    filterFn: "arrHas"
  },
  {
    id: "Created",
    accessorKey: "createdAt",
    enableColumnFilter: false,
    header: ({ column }) => renderComponent(DataTableSortingButton, { column, datatype: "date" }),
    cell: ({ row }) => renderComponent(DateTooltip, { date: row.original.createdAt })
  },
  {
    id: "Roles",
    accessorFn: (row) => parseRoles(row.role),
    getUniqueValues: (row) => parseRoles(row.role),
    enableColumnFilter: false,
    filterFn: "arrIncludesAll",
    cell: ({ row }) => renderSnippet(rolesSnippet, { roles: parseRoles(row.original.role) })
  },
  {
    id: "actions",
    cell: ({ row: { original } }) =>
      renderComponent(RowActions, {
        href: resolve("/(protected)/dashboard/(admin)/admin/users/[userID]", { userID: original.id }),
        noun: "user",
        id: original.id,
        idLabel: "user ID"
      })
  }
];
