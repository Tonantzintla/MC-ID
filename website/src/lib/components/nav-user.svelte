<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import MinecraftAvatar from "$components/minecraft-avatar.svelte";
  import * as DropdownMenu from "$ui/dropdown-menu";
  import * as Sidebar from "$ui/sidebar";
  import ChevronsUpDownIcon from "@lucide/svelte/icons/chevrons-up-down";
  import LogOutIcon from "@lucide/svelte/icons/log-out";

  const sidebar = Sidebar.useSidebar();
</script>

<Sidebar.Menu>
  <Sidebar.MenuItem>
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        {#snippet child({ props })}
          <Sidebar.MenuButton
            size="lg"
            class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            {...props}>
            <MinecraftAvatar account={page.data.primaryMcAccount} class="size-8" />
            <div class="grid flex-1 text-left text-sm leading-tight">
              <span class="truncate font-medium">{page.data.primaryMcAccount?.username}</span>
              <span class="truncate text-xs">{page.data.user?.email}</span>
            </div>

            <ChevronsUpDownIcon class="ml-auto size-4" />
          </Sidebar.MenuButton>
        {/snippet}
      </DropdownMenu.Trigger>
      <DropdownMenu.Content
        class="w-(--bits-dropdown-menu-anchor-width) min-w-56 rounded-lg"
        side={sidebar.isMobile ? "bottom" : "right"}
        align="end"
        sideOffset={4}>
        <DropdownMenu.Label><span class="block truncate">{page.data.user?.email}</span></DropdownMenu.Label>
        <DropdownMenu.Separator />
        <DropdownMenu.Item>
          {#snippet child({ props })}
            <a href={resolve("logout")} {...props}><LogOutIcon /> Log out</a>
          {/snippet}
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  </Sidebar.MenuItem>
</Sidebar.Menu>
