<script lang="ts">
  import DataTable, { yesNoOptions } from "$components/data-table/table.svelte";
  import { roles } from "#lib/roles";
  import type { PageProps } from "./$types";
  import { columns } from "./columns";

  const { data }: PageProps = $props();
</script>

<DataTable
  data={data.users}
  {columns}
  columnVisibility={{ ID: false }}
  facets={{ "Email Verified": yesNoOptions, Banned: yesNoOptions, Roles: roles }} />
