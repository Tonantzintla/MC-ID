<script lang="ts" module>
  type NewPassword = { "new-password": string; "confirm-password": string };
</script>

<script lang="ts" generics="T extends NewPassword">
  import * as Password from "$ui/extras/password";
  import * as Form from "$ui/form";
  import type { ZxcvbnResult } from "@zxcvbn-ts/core";
  import { untrack } from "svelte";
  import type { SuperForm } from "sveltekit-superforms";

  const { form, label = "New Password" }: { form: SuperForm<T>; label?: string } = $props();

  const strengthNames = ["Poor", "Weak", "Average", "Strong", "Secure"];

  let strength = $state<ZxcvbnResult>();

  // Form.Field cannot resolve a field name on a generic form.
  const fields = untrack(() => form as unknown as SuperForm<NewPassword>);
  const { form: formData } = fields;
</script>

<Form.Field form={fields} name="new-password">
  <Form.Control>
    {#snippet children({ props })}
      <Form.Label>{label}</Form.Label>
      <Form.Description>Use at least 8 characters. Common words, names and dates are easy to guess.</Form.Description>
      <Password.Root>
        <Password.Input {...props} bind:value={$formData["new-password"]} autocomplete="new-password">
          <Password.ToggleVisibility />
        </Password.Input>
        <div class="flex flex-col gap-1">
          <Password.Strength bind:strength />
          {#if $formData["new-password"]}
            <span class="text-sm text-muted-foreground">
              {strengthNames[strength?.score ?? 0]}
            </span>
          {/if}
        </div>
      </Password.Root>
      <Form.FieldErrors variant="single" />
    {/snippet}
  </Form.Control>
</Form.Field>

<Form.Field form={fields} name="confirm-password">
  <Form.Control>
    {#snippet children({ props })}
      <Form.Label>Confirm Password</Form.Label>
      <Password.Root>
        <Password.Input {...props} bind:value={$formData["confirm-password"]} autocomplete="new-password">
          <Password.ToggleVisibility />
        </Password.Input>
      </Password.Root>
      <Form.FieldErrors variant="single" />
    {/snippet}
  </Form.Control>
</Form.Field>
