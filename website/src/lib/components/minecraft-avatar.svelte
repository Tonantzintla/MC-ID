<script lang="ts">
  import * as Avatar from "$ui/avatar";
  import { cn } from "$utils";
  import type { PrimaryMcAccount } from "#lib/server/auth";

  /** The player's face. Decorative: always place it next to the visible username. */
  const { account, class: className }: { account?: PrimaryMcAccount | null; class?: string } = $props();
</script>

<Avatar.Root class={cn("rounded-none after:rounded-none after:border-0", className)}>
  {#if account}
    <Avatar.Image src="https://nmsr.nickac.dev/face/{account.uuid}" alt="" class="rounded-none" />
  {/if}
  <Avatar.Fallback class="rounded-none">{account?.username.slice(0, 2).toUpperCase()}</Avatar.Fallback>
</Avatar.Root>
