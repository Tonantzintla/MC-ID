<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { Button } from "$ui/button";
  import * as Card from "$ui/card";
  import * as Empty from "$ui/empty";
  import * as Form from "$ui/form";
  import { Spinner } from "$ui/spinner";
  import XIcon from "@lucide/svelte/icons/x";
  import { untrack } from "svelte";
  import { superForm } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { toastEnhance } from "#lib/toast";
  import NewPasswordFields from "../new-password-fields.svelte";
  import type { PageProps } from "./$types";
  import { resetPasswordFormSchema } from "./schema";

  const { data }: PageProps = $props();

  const token = $derived(page.url.searchParams.get("token"));

  const form = untrack(() =>
    superForm(data.resetPasswordForm, {
      validators: zodClient(resetPasswordFormSchema),
      dataType: "json",
      validationMethod: "onblur"
    })
  );

  const { form: formData, enhance, tainted, isTainted, submitting } = form;
</script>

<Card.Root class="bg-background">
  <Card.Header>
    <Card.Title>Reset Password</Card.Title>
  </Card.Header>
  <Card.Content>
    {#if !token}
      <div class="rounded-2xl border border-dashed">
        <Empty.Root>
          <Empty.Header>
            <Empty.Media variant="icon">
              <XIcon />
            </Empty.Media>
            <Empty.Title>This reset link is invalid or has expired</Empty.Title>
            <Empty.Description>Request a new link to choose a new password.</Empty.Description>
          </Empty.Header>
          <Empty.Content>
            <Button size="sm" href={resolve("login/forgot-password")}>Request a new link</Button>
          </Empty.Content>
        </Empty.Root>
      </div>
    {:else}
      <form
        method="POST"
        action="?/reset"
        use:enhance={toastEnhance({
          loading: "Resetting your password...",
          success: "Password reset. Log in with your new password.",
          error: "Could not reset your password. Please try again.",
          onSubmit: () => {
            $formData.token = token;
          }
        })}
        class="space-y-6 px-4 md:px-0">
        <NewPasswordFields {form} />

        <Form.Button disabled={!isTainted($tainted) || $submitting} class="w-full">
          {#if $submitting}<Spinner data-icon="inline-start" />{/if}
          Reset Password
        </Form.Button>
      </form>
    {/if}
  </Card.Content>
</Card.Root>
