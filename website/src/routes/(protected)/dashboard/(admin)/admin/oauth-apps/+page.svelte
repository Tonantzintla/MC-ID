<script lang="ts">
  import DataTable, { yesNoOptions } from "$components/data-table/table.svelte";
  import type { PageProps } from "./$types";
  import { columns } from "./columns";

  const { data }: PageProps = $props();
</script>

<DataTable
  data={data.oauthClients}
  {columns}
  columnVisibility={{ "Client ID": false, Disabled: false }}
  facets={{ Disabled: yesNoOptions }} />
