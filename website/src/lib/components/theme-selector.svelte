<script lang="ts">
  import { Button } from "$ui/button";
  import * as DropdownMenu from "$ui/dropdown-menu";
  import MonitorIcon from "@lucide/svelte/icons/monitor";
  import MoonIcon from "@lucide/svelte/icons/moon";
  import SunIcon from "@lucide/svelte/icons/sun";
  import { resetMode, setMode } from "mode-watcher";
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      <Button {...props} variant="outline" size="icon" aria-label="Change theme">
        <!-- CSS picks the icon: the server does not know the theme, so a script would first paint the wrong one. -->
        <SunIcon class="dark:hidden" />
        <MoonIcon class="hidden dark:block" />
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
