<script lang="ts">
  import * as Item from "$ui/item";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import CircleX from "@lucide/svelte/icons/circle-x";

  const { granted, description }: { granted: boolean; description: string } = $props();
</script>

<Item.Root size="sm" class={["py-2", { "opacity-70": !granted }]}>
  <Item.Media>
    {#if granted}
      <CircleCheck class="size-5 text-primary" />
    {:else}
      <CircleX class="size-5" />
    {/if}
  </Item.Media>
  <Item.Content>
    <Item.Title>
      {#if !granted}<span class="sr-only">Not requested:</span>{/if}
      {description}
    </Item.Title>
  </Item.Content>
</Item.Root>
