<script lang="ts">
  import * as AlertDialog from "$ui/alert-dialog";
  import { Button } from "$ui/button";
  import { Spinner } from "$ui/spinner";
  import type { Snippet } from "svelte";
  import { toastAction } from "#lib/toast";

  let {
    trigger,
    title,
    description,
    confirm,
    destructive = true,
    action,
    toasts
  }: {
    /** Spread the given props on the button that opens the dialog. */
    trigger: Snippet<[Record<string, unknown>]>;
    title: string;
    description: string;
    confirm: string;
    destructive?: boolean;
    action: () => Promise<unknown>;
    toasts: Parameters<typeof toastAction>[1];
  } = $props();

  let open = $state(false);
  let pending = $state(false);

  async function run() {
    pending = true;
    if (await toastAction(action(), toasts)) open = false;
    pending = false;
  }
</script>

<AlertDialog.Root bind:open>
  <AlertDialog.Trigger>
    {#snippet child({ props })}{@render trigger(props)}{/snippet}
  </AlertDialog.Trigger>
  <AlertDialog.Content>
    <AlertDialog.Header>
      <AlertDialog.Title>{title}</AlertDialog.Title>
      <AlertDialog.Description>{description}</AlertDialog.Description>
    </AlertDialog.Header>
    <AlertDialog.Footer>
      <AlertDialog.Cancel disabled={pending}>Cancel</AlertDialog.Cancel>
      <Button variant={destructive ? "destructive" : "default"} onclick={run} disabled={pending}>
        {#if pending}<Spinner data-icon="inline-start" />{/if}
        {confirm}
      </Button>
    </AlertDialog.Footer>
  </AlertDialog.Content>
</AlertDialog.Root>
