<script lang="ts">
  import * as Password from "$ui/extras/password";
  import * as Form from "$ui/form";
  import { Input } from "$ui/input";
  import { Spinner } from "$ui/spinner";
  import { untrack } from "svelte";
  import { superForm } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { toastEnhance } from "#lib/toast";
  import type { PageData } from "./$types";
  import { accountDeletionSchema } from "./schema";

  const { data }: { data: PageData } = $props();

  const form = untrack(() =>
    superForm(data.accountDeletionForm, {
      validators: zodClient(accountDeletionSchema),
      dataType: "json",
      validationMethod: "onblur"
    })
  );

  const { form: formData, enhance, tainted, isTainted, submitting } = form;
</script>

<form
  method="POST"
  action="?/deleteAccount"
  use:enhance={toastEnhance({
    loading: "Deleting your account...",
    success: "Account deleted",
    error: "Could not delete your account. Try again later."
  })}
  class="flex flex-col gap-4 px-4 md:px-0">
  <Form.Field {form} name="current-password">
    <Form.Control>
      {#snippet children({ props })}
        <Form.Label>Current Password</Form.Label>
        <Password.Root>
          <Password.Input {...props} bind:value={$formData["current-password"]} autocomplete="current-password">
            <Password.ToggleVisibility />
          </Password.Input>
        </Password.Root>
        <Form.FieldErrors variant="single" />
      {/snippet}
    </Form.Control>
  </Form.Field>
  <Form.Field {form} name="confirm">
    <Form.Control>
      {#snippet children({ props })}
        <Form.Label>Confirmation</Form.Label>
        <Form.Description>
          Please type <span class="font-bold">DELETE</span> in the input below to confirm that you want to delete your account.
        </Form.Description>
        <Input {...props} bind:value={$formData.confirm} type="text" />
        <Form.FieldErrors variant="single" />
      {/snippet}
    </Form.Control>
  </Form.Field>
  <Form.Button variant="destructive" disabled={!isTainted($tainted) || $submitting}>
    {#if $submitting}<Spinner data-icon="inline-start" />{/if}
    Delete Account
  </Form.Button>
</form>
