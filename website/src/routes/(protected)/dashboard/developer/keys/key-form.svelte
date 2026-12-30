<script lang="ts">
  import { page } from "$app/state";
  import * as Form from "$ui/form";
  import { Input } from "$ui/input";
  import { Spinner } from "$ui/spinner";
  import { untrack } from "svelte";
  import { superForm, type Infer, type SuperValidated } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { toastEnhance } from "#lib/toast";
  import { keySchema, type KeySchema } from "./schema";

  const { data }: { data: { keyForm: SuperValidated<Infer<KeySchema>> } } = $props();

  const emailVerified = $derived(page.data.user?.emailVerified ?? false);

  const keyForm = superForm(
    untrack(() => data.keyForm),
    {
      validators: zodClient(keySchema),
      dataType: "json",
      validationMethod: "onblur"
    }
  );

  const {
    form: keyFormData,
    enhance: keyEnhance,
    tainted: keyTainted,
    isTainted: keyIsTainted,
    submitting: keySubmitting,
    errors: keyErrors
  } = keyForm;

  const buttonDisabled = $derived(
    !keyIsTainted($keyTainted) || $keySubmitting || !emailVerified || ($keyErrors.name?.length ?? 0) > 0
  );
</script>

<form
  method="POST"
  action="?/createKey"
  use:keyEnhance={toastEnhance({
    loading: "Creating your key...",
    success: "Key created",
    error: "Could not create the key. Try again."
  })}
  class="flex flex-col gap-4 px-4 md:px-0">
  <Form.Field form={keyForm} name="name">
    <Form.Control>
      {#snippet children({ props })}
        <Form.Label>Key Name</Form.Label>
        <Form.Description>
          Players see this name in Minecraft next to the code for your app, so use your app's name.
        </Form.Description>
        <Input {...props} bind:value={$keyFormData.name} maxlength={32} type="text" autocomplete="off" />
        <Form.FieldErrors variant="single" />
      {/snippet}
    </Form.Control>
  </Form.Field>

  <Form.Button disabled={buttonDisabled}>
    {#if $keySubmitting}<Spinner data-icon="inline-start" />{/if}
    Create Key
  </Form.Button>
</form>
