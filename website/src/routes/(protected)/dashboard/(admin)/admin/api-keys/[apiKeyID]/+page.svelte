<script lang="ts">
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import ConfirmDialog from "$components/confirm-dialog.svelte";
  import { DateTooltip } from "$components/data-table";
  import MinecraftUser from "$components/data-table/minecraft-user.svelte";
  import * as AlertDialog from "$ui/alert-dialog";
  import { Badge } from "$ui/badge";
  import { Button } from "$ui/button";
  import * as ButtonGroup from "$ui/button-group";
  import * as Card from "$ui/card";
  import * as Form from "$ui/form";
  import { Input } from "$ui/input";
  import * as Item from "$ui/item";
  import { Spinner } from "$ui/spinner";
  import { Switch } from "$ui/switch";
  import BanIcon from "@lucide/svelte/icons/ban";
  import KeyIcon from "@lucide/svelte/icons/key";
  import { formatDuration, intervalToDuration } from "date-fns";
  import { untrack } from "svelte";
  import { superForm } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { toastEnhance } from "#lib/toast";
  import type { PageProps } from "./$types";
  import { deleteApiKey } from "./delete-api-key.remote";
  import { updateKeySchema } from "./schema";

  const { data }: PageProps = $props();
  const { apiKey } = $derived(data);

  let updateModalOpen = $state(false);

  const updateKeyForm = untrack(() =>
    superForm(data.updateKeyForm, {
      validators: zodClient(updateKeySchema),
      dataType: "json",
      validationMethod: "onblur",
      invalidateAll: "pessimistic"
    })
  );
  const { form: formData, enhance, tainted, isTainted, submitting } = updateKeyForm;
</script>

<Card.Root class="mx-auto w-full max-w-2xl">
  <Card.Header>
    <Card.Title>API Key Details</Card.Title>
  </Card.Header>
  <Card.Content class="space-y-4">
    <Item.Root variant="outline">
      <Item.Header>Owner</Item.Header>
      <Item.Content>
        <MinecraftUser minecraftAccount={apiKey.minecraftAccount} />
      </Item.Content>
    </Item.Root>
    <Item.Root variant="outline">
      <Item.Header class="justify-start">
        {apiKey.name}
        {#if !apiKey.enabled}
          <Badge variant="destructive">
            <BanIcon />
            Disabled
          </Badge>
        {/if}
      </Item.Header>
      <Item.Media variant="icon">
        <KeyIcon />
      </Item.Media>
      <Item.Content>
        <div class="flex flex-col gap-1 text-sm text-muted-foreground">
          <p>
            Created <DateTooltip date={apiKey.createdAt} />
          </p>
          <p>
            Updated <DateTooltip date={apiKey.updatedAt} />
          </p>
        </div>
      </Item.Content>
    </Item.Root>
  </Card.Content>
  <Card.Footer>
    <ButtonGroup.Root>
      <AlertDialog.Root bind:open={updateModalOpen}>
        <AlertDialog.Trigger>
          {#snippet child({ props })}
            <Button {...props}>Update key</Button>
          {/snippet}
        </AlertDialog.Trigger>
        <AlertDialog.Content>
          <form
            method="POST"
            action="?/updateKey"
            use:enhance={toastEnhance({
              loading: "Updating the key...",
              success: "Key updated",
              error: "Could not update the key. Try again.",
              onSuccess: () => (updateModalOpen = false)
            })}
            class="contents">
            <AlertDialog.Header>
              <AlertDialog.Title>Update API key</AlertDialog.Title>
              <AlertDialog.Description>
                Changes apply to <span class="font-semibold">{apiKey.name}</span> as soon as you save.
              </AlertDialog.Description>
            </AlertDialog.Header>
            <Form.Field form={updateKeyForm} name="enabled">
              <Form.Control>
                {#snippet children({ props })}
                  <Form.Label>Enabled</Form.Label>
                  <Switch {...props} bind:checked={$formData.enabled} />
                {/snippet}
              </Form.Control>
            </Form.Field>

            <Form.Field form={updateKeyForm} name="limited">
              <Form.Control>
                {#snippet children({ props })}
                  <Form.Label>Limit requests</Form.Label>
                  <Switch {...props} bind:checked={$formData.limited} />
                {/snippet}
              </Form.Control>
            </Form.Field>

            <Form.Field form={updateKeyForm} name="refillInterval">
              <Form.Control>
                {#snippet children({ props })}
                  <Form.Label>Time window</Form.Label>
                  <Form.Description>
                    Time window in milliseconds.
                    {#if $formData.refillInterval >= 1000}
                      This is {formatDuration(intervalToDuration({ start: 0, end: $formData.refillInterval }))}.
                    {/if}
                  </Form.Description>
                  <Input
                    {...props}
                    type="number"
                    min="1"
                    disabled={!$formData.limited}
                    bind:value={$formData.refillInterval} />
                {/snippet}
              </Form.Control>
              <Form.FieldErrors variant="single" />
            </Form.Field>

            <Form.Field form={updateKeyForm} name="refillAmount">
              <Form.Control>
                {#snippet children({ props })}
                  <Form.Label>Requests per window</Form.Label>
                  <Form.Description>The key works again when the next window starts.</Form.Description>
                  <Input
                    {...props}
                    type="number"
                    min="1"
                    disabled={!$formData.limited}
                    bind:value={$formData.refillAmount} />
                {/snippet}
              </Form.Control>
              <Form.FieldErrors variant="single" />
            </Form.Field>
            <AlertDialog.Footer>
              <AlertDialog.Cancel type="button">Cancel</AlertDialog.Cancel>
              <Form.Button disabled={!isTainted($tainted) || $submitting}>
                {#if $submitting}<Spinner data-icon="inline-start" />{/if}
                Save changes
              </Form.Button>
            </AlertDialog.Footer>
          </form>
        </AlertDialog.Content>
      </AlertDialog.Root>
      <ConfirmDialog
        title="Delete this API key?"
        description="{apiKey.name ?? 'The key'} stops working immediately. This cannot be undone."
        confirm="Delete key"
        action={async () => {
          await deleteApiKey(apiKey.id);
          await goto(resolve("/(protected)/dashboard/(admin)/admin/api-keys"));
        }}
        toasts={{
          loading: "Deleting the key...",
          success: "Key deleted",
          error: "Could not delete the key. Try again."
        }}>
        {#snippet trigger(props)}
          <Button {...props} variant="destructive">Delete key</Button>
        {/snippet}
      </ConfirmDialog>
    </ButtonGroup.Root>
  </Card.Footer>
</Card.Root>
