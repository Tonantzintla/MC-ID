<script lang="ts">
  import MonitorIcon from "@lucide/svelte/icons/monitor";
  import MoonIcon from "@lucide/svelte/icons/moon";
  import SunIcon from "@lucide/svelte/icons/sun";
  import { mode, resetMode, setMode } from "mode-watcher";
  import { Button } from "#lib/components/ui/button";
  import * as DropdownMenu from "#lib/components/ui/dropdown-menu";
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      <Button {...props} variant="outline" size="icon" aria-label="Change theme">
        {#if mode.current === "light"}
          <SunIcon />
        {:else if mode.current === "dark"}
          <MoonIcon />
        {:else}
          <MonitorIcon />
        {/if}
      </Button>
    {/snippet}
  </DropdownMenu.Trigger>

  <DropdownMenu.Content>
    <DropdownMenu.Group>
      <DropdownMenu.GroupHeading>Theme</DropdownMenu.GroupHeading>
      <DropdownMenu.Separator />
      <DropdownMenu.Item onclick={() => setMode("light")}>
        <SunIcon class="size-4" />
        Light
      </DropdownMenu.Item>
      <DropdownMenu.Item onclick={() => setMode("dark")}>
        <MoonIcon class="size-4" />
        Dark
      </DropdownMenu.Item>
      <DropdownMenu.Item onclick={resetMode}>
        <MonitorIcon class="size-4" />
        System
      </DropdownMenu.Item>
    </DropdownMenu.Group>
  </DropdownMenu.Content>
</DropdownMenu.Root>
