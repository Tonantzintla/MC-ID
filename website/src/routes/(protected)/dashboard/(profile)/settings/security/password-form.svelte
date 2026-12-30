<script lang="ts">
  import * as Password from "$ui/extras/password";
  import * as Form from "$ui/form";
  import { Spinner } from "$ui/spinner";
  import { untrack } from "svelte";
  import { superForm, type Infer, type SuperValidated } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { toastEnhance } from "#lib/toast";
  import NewPasswordFields from "#routes/login/new-password-fields.svelte";
  import { passwordUpdateSchema, type PasswordUpdateSchema } from "./schema";

  const { data }: { data: { passwordUpdateForm: SuperValidated<Infer<PasswordUpdateSchema>> } } = $props();

  const form = untrack(() =>
    superForm(data.passwordUpdateForm, {
      validators: zodClient(passwordUpdateSchema),
      dataType: "json",
      validationMethod: "onblur"
    })
  );

  const { form: formData, enhance, tainted, isTainted, submitting } = form;
</script>

<form
  method="POST"
  action="?/updatePassword"
  use:enhance={toastEnhance({
    loading: "Updating your password...",
    success: "Password updated",
    error: "Could not update your password. Please try again."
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

  <NewPasswordFields {form} />

  <Form.Button disabled={!isTainted($tainted) || $submitting}>
    {#if $submitting}<Spinner data-icon="inline-start" />{/if}
    Update Password
  </Form.Button>
</form>
