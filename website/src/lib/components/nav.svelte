<script lang="ts">
  import { page } from "$app/state";
  import type { NavItem } from "$components/app-sidebar.svelte";
  import * as Collapsible from "$ui/collapsible";
  import * as Sidebar from "$ui/sidebar";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import { slide } from "svelte/transition";

  let {
    items,
    title,
    open = $bindable(true)
  }: {
    items: NavItem[];
    title: string;
    open?: boolean;
  } = $props();

  // Every dashboard page starts with /dashboard, so Home only matches itself.
  const isActive = (url: string) =>
    page.url.pathname === url || (url !== "/dashboard" && page.url.pathname.startsWith(`${url}/`));
</script>

<Sidebar.Group>
  <Collapsible.Root bind:open class="group/collapsible-title">
    <Sidebar.GroupLabel class="mb-1 w-full text-left hover:bg-sidebar-accent">
      {#snippet child({ props })}
        <Collapsible.Trigger {...props}>
          {title}
          <ChevronRightIcon
            class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible-title:rotate-90" />
        </Collapsible.Trigger>
      {/snippet}
    </Sidebar.GroupLabel>
    <Collapsible.Content forceMount>
      {#snippet child({ props, open })}
        {#if open}
          <div {...props} transition:slide={{ duration: 150 }}>
            <Sidebar.Menu>
              {#each items as item (item.title)}
                {#if !item.subItems}
                  <Sidebar.MenuItem>
                    <Sidebar.MenuButton isActive={isActive(item.url)}>
                      {#snippet child({ props })}
                        <!-- eslint-disable svelte/no-navigation-without-resolve -->
                        <a href={item.url} {...props} target={item.target}>
                          <item.icon />
                          <span>{item.title}</span>
                        </a>
                        <!-- eslint-enable svelte/no-navigation-without-resolve -->
                      {/snippet}
                    </Sidebar.MenuButton>
                  </Sidebar.MenuItem>
                {:else}
                  {@const active = item.subItems.some(({ url }) => isActive(url))}
                  <Collapsible.Root open={active} class="group/collapsible">
                    {#snippet child({ props })}
                      <Sidebar.MenuItem {...props}>
                        <Collapsible.Trigger>
                          {#snippet child({ props })}
                            <Sidebar.MenuButton
                              {...props}
                              isActive={active}
                              class="group-data-[state=open]/collapsible:data-[active=true]:bg-transparent">
                              <item.icon />

                              <span>{item.title}</span>
                              <ChevronRightIcon
                                class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                            </Sidebar.MenuButton>
                          {/snippet}
                        </Collapsible.Trigger>
                        <Collapsible.Content forceMount>
                          {#snippet child({ props: subItemProps, open: subItemOpen })}
                            {#if subItemOpen}
                              <div {...subItemProps} transition:slide={{ duration: 150 }}>
                                <Sidebar.MenuSub>
                                  {#each item.subItems as subItem (subItem.title)}
                                    <Sidebar.MenuSubItem>
                                      <Sidebar.MenuSubButton isActive={isActive(subItem.url)}>
                                        {#snippet child({ props })}
                                          <!-- eslint-disable svelte/no-navigation-without-resolve -->
                                          <a href={subItem.url} {...props}>
                                            <subItem.icon />
                                            <span>{subItem.title}</span>
                                          </a>
                                          <!-- eslint-enable svelte/no-navigation-without-resolve -->
                                        {/snippet}
                                      </Sidebar.MenuSubButton>
                                    </Sidebar.MenuSubItem>
                                  {/each}
                                </Sidebar.MenuSub>
                              </div>
                            {/if}
                          {/snippet}
                        </Collapsible.Content>
                      </Sidebar.MenuItem>
                    {/snippet}
                  </Collapsible.Root>
                {/if}
              {/each}
            </Sidebar.Menu>
          </div>
        {/if}
      {/snippet}
    </Collapsible.Content>
  </Collapsible.Root>
</Sidebar.Group>
