<script lang="ts">
  import { page } from "$app/state";
  import AppSidebar from "$components/app-sidebar.svelte";
  import * as Breadcrumb from "$ui/breadcrumb";
  import { Separator } from "$ui/separator";
  import * as Sidebar from "$ui/sidebar";
  import type { LayoutProps } from "./$types";

  let { data, children }: LayoutProps = $props();

  const foldersWithoutPage = new Set(["settings", "admin", "oauth"]);
  const breadcrumbs = $derived(
    page.url.pathname
      .split("/")
      .filter(Boolean)
      .map((segment, i, segments) => ({
        label: i === 0 ? "Home" : segment,
        href: foldersWithoutPage.has(segment) ? null : `/${segments.slice(0, i + 1).join("/")}`
      }))
  );
</script>

<Sidebar.Provider open={data.sidebarOpen}>
  {#if data.primaryMcAccount}
    <AppSidebar />
  {/if}
  <Sidebar.Inset>
    <header class="flex h-16 shrink-0 items-center gap-2">
      <div class="flex items-center gap-2 px-4">
        {#if data.primaryMcAccount}
          <Sidebar.Trigger class="-ml-1" />
          <Separator orientation="vertical" class="mr-2 data-[orientation=vertical]:h-4" />
        {/if}
        <Breadcrumb.Root>
          <Breadcrumb.List>
            {#each breadcrumbs as { label, href }, index (index)}
              {@const isLast = index === breadcrumbs.length - 1}
              <Breadcrumb.Item>
                <span class="capitalize">
                  {#if isLast}
                    <Breadcrumb.Page>{label}</Breadcrumb.Page>
                  {:else if href}
                    <Breadcrumb.Link {href}>{label}</Breadcrumb.Link>
                  {:else}
                    {label}
                  {/if}
                </span>
              </Breadcrumb.Item>
              {#if !isLast}
                <Breadcrumb.Separator />
              {/if}
            {/each}
          </Breadcrumb.List>
        </Breadcrumb.Root>
      </div>
    </header>
    <div>
      {@render children?.()}
    </div>
  </Sidebar.Inset>
</Sidebar.Provider>
