<script lang="ts">
  import type { ResolvedPathname } from "$app/types";
  import { Button } from "$ui/button";
  import * as DropdownMenu from "$ui/dropdown-menu";
  import EllipsisIcon from "@lucide/svelte/icons/ellipsis";
  import { toast } from "svelte-sonner";

  const { href, noun, id, idLabel }: { href: ResolvedPathname; noun: string; id: string; idLabel: string } = $props();
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      <Button {...props} variant="ghost" size="icon-sm">
        <span class="sr-only">Open menu</span>
        <EllipsisIcon />
      </Button>
    {/snippet}
  </DropdownMenu.Trigger>
  <DropdownMenu.Content>
    <DropdownMenu.Group>
      <DropdownMenu.Label>Actions</DropdownMenu.Label>
      <DropdownMenu.Item>
        {#snippet child({ props })}
          <a {href} {...props}>View {noun}</a>
        {/snippet}
      </DropdownMenu.Item>
    </DropdownMenu.Group>
    <DropdownMenu.Separator />
    <DropdownMenu.Item
      onclick={() =>
        toast.promise(navigator.clipboard.writeText(id), {
          loading: `Copying ${idLabel}...`,
          success: `Copied ${idLabel}`,
          error: `Could not copy the ${idLabel}. Allow clipboard access and try again.`
        })}>
      Copy {idLabel}
    </DropdownMenu.Item>
  </DropdownMenu.Content>
</DropdownMenu.Root>
