<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import X from "@lucide/svelte/icons/x";
  import type { Verdict } from "#lib/constants/comparison";

  let { value, goodWhen, class: className = "" }: { value: Verdict; goodWhen: boolean; class?: string } = $props();

  const good = $derived(value === goodWhen);
</script>

{#if typeof value === "boolean"}
  {@const Icon = value ? Check : X}
  <span class="inline-flex items-center gap-1.5 {className}">
    <Icon
      aria-hidden="true"
      class="size-4 flex-none {good ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'}" />
    <span class={good ? "text-foreground" : "text-muted-foreground"}>{value ? "Yes" : "No"}</span>
  </span>
{:else}
  <span class={className}>{value}</span>
{/if}
