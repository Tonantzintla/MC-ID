<script lang="ts">
  import { resolve } from "$app/paths";
  import { Button } from "$ui/button";
  import * as Card from "$ui/card";
  import * as Form from "$ui/form";
  import { Input } from "$ui/input";
  import { Spinner } from "$ui/spinner";
  import { untrack } from "svelte";
  import { superForm } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { toastEnhance } from "#lib/toast";
  import type { PageProps } from "./$types";
  import { forgotPasswordSchema } from "./schema";

  const { data }: PageProps = $props();

  const form = untrack(() =>
    superForm(data.forgotPasswordForm, {
      validators: zodClient(forgotPasswordSchema),
      dataType: "json",
      validationMethod: "onblur"
    })
  );

  const { form: formData, enhance, tainted, isTainted, submitting } = form;
</script>

<Card.Root class="bg-background">
  <Card.Header>
    <Card.Title>Forgot Password</Card.Title>
    <Card.Description>Enter your MC-ID email below to receive a password reset link</Card.Description>
  </Card.Header>
  <Card.Content class="space-y-2">
    <form
      method="POST"
      action="?/request"
      use:enhance={toastEnhance({
        loading: "Requesting a reset link...",
        success: "If an account with that email exists, a password reset link has been sent.",
        error: "Could not send a reset link. Please try again."
      })}
      class="relative mx-auto flex h-1/2 max-w-md flex-col justify-center gap-y-2 self-center px-4 md:px-0">
      <Form.Field {form} name="email">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>Email</Form.Label>
            <Input {...props} bind:value={$formData.email} type="email" autocomplete="email" />
            <Form.FieldErrors variant="single" />
          {/snippet}
        </Form.Control>
      </Form.Field>

      <Form.Button disabled={!isTainted($tainted) || $submitting}>
        {#if $submitting}<Spinner data-icon="inline-start" />{/if}
        Send Reset Link
      </Form.Button>
    </form>
  </Card.Content>
  <Card.Footer class="flex flex-col items-center justify-center gap-y-2">
    <p class="w-full text-center text-sm">
      <span class="text-muted-foreground">Remembered your password?</span>
      <Button
        variant="link"
        href={resolve("login")}
        disabled={$submitting}
        class="inline-block p-0 underline underline-offset-2">
        Log in
      </Button>
    </p>
  </Card.Footer>
</Card.Root>
