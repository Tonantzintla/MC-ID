<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import X from "@lucide/svelte/icons/x";
  import type { Verdict } from "#lib/constants/comparison";

  let { value, goodWhen = true }: { value: Verdict; goodWhen?: boolean } = $props();

  const good = $derived(value === goodWhen);
</script>

{#if typeof value === "boolean"}
  {@const Icon = value ? Check : X}
  <span class="inline-flex items-center gap-1.5">
    <Icon class={["size-4 flex-none", good ? "text-primary" : "text-muted-foreground"]} />
    <span class={good ? "text-foreground" : "text-muted-foreground"}>{value ? "Yes" : "No"}</span>
  </span>
{:else}
  {value}
{/if}
