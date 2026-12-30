<script lang="ts">
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { Button } from "$ui/button";
  import * as Card from "$ui/card";
  import * as Password from "$ui/extras/password";
  import * as Form from "$ui/form";
  import { Input } from "$ui/input";
  import { Spinner } from "$ui/spinner";
  import Key from "@lucide/svelte/icons/key";
  import { onMount, untrack } from "svelte";
  import { toast } from "svelte-sonner";
  import { superForm, type Infer, type SuperValidated } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { authClient } from "#lib/auth-client";
  import { getOAuthQuery } from "#lib/oauth-query";
  import { toastEnhance } from "#lib/toast";
  import { loginFormSchema, type LoginFormSchema } from "./schema";

  const { data, onSignUp }: { data: { loginForm: SuperValidated<Infer<LoginFormSchema>> }; onSignUp: () => void } =
    $props();

  const oauthQuery = $derived(getOAuthQuery(page.url.searchParams));

  const form = untrack(() =>
    superForm(data.loginForm, {
      validators: zodClient(loginFormSchema),
      dataType: "json",
      validationMethod: "onblur"
    })
  );

  const { form: formData, enhance, tainted, isTainted, submitting } = form;

  async function signInWithPasskey(autoFill = false) {
    let reported = false;
    const request = authClient.signIn.passkey({
      autoFill,
      fetchOptions: {
        onSuccess: ({ data }) => {
          if (data?.redirect && typeof data.url === "string") {
            window.location.assign(data.url);
          } else {
            void goto(resolve("dashboard"));
          }
        },
        onError: ({ error }) => {
          reported = true;
          toast.error(
            error.error === "invalid_signature"
              ? "This sign-in request has expired. Go back to the app and try again."
              : "Could not log in with this passkey. Try again or use your password."
          );
        }
      }
    });
    // onError only covers the last request, so earlier failures would end silently.
    const { error } = await request.catch((error: unknown) => ({ error }));
    if (error && !autoFill && !reported) {
      toast.error("Passkey login did not finish. Try again or use your password.");
    }
  }

  onMount(() => {
    let disposed = false;
    if (typeof PublicKeyCredential !== "undefined" && PublicKeyCredential.isConditionalMediationAvailable) {
      void PublicKeyCredential.isConditionalMediationAvailable()
        .then((available) => {
          if (available && !disposed) return signInWithPasskey(true);
        })
        .catch(() => {
          // Conditional autofill is optional; manual login remains available.
        });
    }
    return () => {
      disposed = true;
    };
  });
</script>

<Card.Root class="bg-background">
  <Card.Header>
    <Card.Title>Log In</Card.Title>
    <Card.Description>Enter your MC-ID credentials below to log in to your account</Card.Description>
  </Card.Header>
  <Card.Content class="space-y-2">
    <form
      method="POST"
      action={`?/login${oauthQuery ? `&${oauthQuery}` : ""}`}
      use:enhance={toastEnhance({
        loading: "Logging you in...",
        error: "Could not log you in. Please try again."
      })}
      class="relative mx-auto flex h-1/2 max-w-md flex-col justify-center gap-y-2 self-center px-4 md:px-0">
      <Form.Field {form} name="email">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>Email</Form.Label>
            <Input {...props} bind:value={$formData.email} type="email" autocomplete="email webauthn" />
            <Form.FieldErrors variant="single" />
          {/snippet}
        </Form.Control>
      </Form.Field>
      <Form.Field {form} name="current-password">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>Password</Form.Label>
            <Form.Description>
              This is your <span class="font-semibold">MC-ID</span> password.
            </Form.Description>

            <Password.Root>
              <Password.Input
                {...props}
                bind:value={$formData["current-password"]}
                autocomplete="current-password webauthn">
                <Password.ToggleVisibility />
              </Password.Input>
            </Password.Root>
            <Form.FieldErrors variant="single" />
          {/snippet}
        </Form.Control>
      </Form.Field>

      <Form.Button disabled={!isTainted($tainted) || $submitting}>
        {#if $submitting}<Spinner data-icon="inline-start" />{/if}
        Log In
      </Form.Button>
    </form>

    <div class="flex flex-col items-center justify-center gap-y-2 px-4 md:px-0">
      <span class="w-full text-center text-sm text-muted-foreground">Or</span>
      <Button class="w-full" variant="outline" disabled={$submitting} onclick={() => signInWithPasskey()}>
        <Key />
        Log In with Passkey
      </Button>
    </div>
  </Card.Content>
  <Card.Footer class="flex flex-col items-center justify-center gap-y-2">
    <p class="w-full text-center text-sm">
      <span class="text-muted-foreground">Don't have an account?</span>
      <Button
        variant="link"
        onclick={onSignUp}
        disabled={$submitting}
        class="inline-block p-0 underline underline-offset-2">
        Sign up
      </Button>
    </p>
    <p class="w-full text-center text-sm">
      <span class="text-muted-foreground">Forgot your password?</span>
      <Button
        variant="link"
        href={resolve("login/forgot-password")}
        disabled={$submitting}
        class="inline-block p-0 underline underline-offset-2">
        Reset Password
      </Button>
    </p>
  </Card.Footer>
</Card.Root>
