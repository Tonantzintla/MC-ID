<script lang="ts">
  import * as Item from "$ui/item";
  import type { LucideIcon } from "@lucide/svelte";
  import type { Snippet } from "svelte";

  const { icon: Icon, children }: { icon: LucideIcon; children: Snippet } = $props();
</script>

<Item.Root size="sm" class="py-2 opacity-70">
  <Item.Media>
    <Icon class="size-5" />
  </Item.Media>
  <Item.Content>
    <Item.Title>
      <p>{@render children()}</p>
    </Item.Title>
  </Item.Content>
</Item.Root>
