<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import SkinViewer from "$components/blocks/hero/skin-viewer.svelte";
  import * as Alert from "$ui/alert";
  import { Button } from "$ui/button";
  import type { LayoutProps } from "./$types";

  const { data, children }: LayoutProps = $props();
</script>

<div class="mx-auto mb-8 flex max-w-xl flex-col justify-start gap-8 self-center px-2 md:px-0">
  {#if data.primaryMcAccount}
    {#if page.url.pathname !== "/dashboard/connections/discord"}
      <SkinViewer
        skin={data.primaryMcAccount.uuid}
        nameTag={data.primaryMcAccount.username}
        class="aspect-2/1 rounded-lg bg-muted" />
    {/if}
  {:else}
    <Alert.Root>
      <Alert.Title>Link a Minecraft account to use the rest of the dashboard.</Alert.Title>
      {#if page.url.pathname !== "/dashboard/connections/minecraft"}
        <Alert.Description>
          <Button href={resolve("dashboard/connections/minecraft")} variant="link" class="px-0 underline">
            Link an account
          </Button>
        </Alert.Description>
      {/if}
    </Alert.Root>
  {/if}

  {@render children()}
</div>
