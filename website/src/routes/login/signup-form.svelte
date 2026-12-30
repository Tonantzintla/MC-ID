<script lang="ts">
  import { page } from "$app/state";
  import { Button } from "$ui/button";
  import * as Card from "$ui/card";
  import * as Form from "$ui/form";
  import { Input } from "$ui/input";
  import { Spinner } from "$ui/spinner";
  import { untrack } from "svelte";
  import { superForm, type Infer, type SuperValidated } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { getOAuthQuery } from "#lib/oauth-query";
  import { toastEnhance } from "#lib/toast";
  import NewPasswordFields from "./new-password-fields.svelte";
  import { signupFormSchema, type SignupFormSchema } from "./schema";

  const { data, onLogin }: { data: { signupForm: SuperValidated<Infer<SignupFormSchema>> }; onLogin: () => void } =
    $props();

  const oauthQuery = $derived(getOAuthQuery(page.url.searchParams));

  const form = untrack(() =>
    superForm(data.signupForm, {
      validators: zodClient(signupFormSchema),
      dataType: "json",
      validationMethod: "onblur"
    })
  );

  const { form: formData, enhance, tainted, isTainted, submitting } = form;
</script>

<Card.Root class="bg-background">
  <Card.Header>
    <Card.Title>Sign Up</Card.Title>
  </Card.Header>
  <Card.Content>
    <form
      method="POST"
      action={`?/signup${oauthQuery ? `&${oauthQuery}` : ""}`}
      use:enhance={toastEnhance({
        loading: "Creating your account...",
        success: "Account created",
        error: "Could not create your account. Please try again."
      })}
      class="space-y-6 px-4 md:px-0">
      <Form.Field {form} name="email">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>Email</Form.Label>
            <Form.Description>We'll send you a confirmation email to verify your account.</Form.Description>
            <Input {...props} bind:value={$formData.email} type="email" autocomplete="email" />
            <Form.FieldErrors variant="single" />
          {/snippet}
        </Form.Control>
      </Form.Field>

      <NewPasswordFields {form} label="Password" />

      <Form.Button disabled={!isTainted($tainted) || $submitting} class="w-full">
        {#if $submitting}<Spinner data-icon="inline-start" />{/if}
        Create Account
      </Form.Button>
    </form>
  </Card.Content>
  <Card.Footer>
    <p class="w-full text-center text-sm">
      <span class="text-muted-foreground">Already have an account?</span>
      <Button variant="link" onclick={onLogin} class="inline-block p-0 underline underline-offset-2">Log in</Button>
    </p>
  </Card.Footer>
</Card.Root>
