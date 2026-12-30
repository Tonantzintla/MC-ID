<script lang="ts">
  import { refreshAll } from "$app/navigation";
  import { Badge } from "$ui/badge";
  import { Button } from "$ui/button";
  import * as Form from "$ui/form";
  import { Input } from "$ui/input";
  import { Label } from "$ui/label";
  import { Spinner } from "$ui/spinner";
  import BadgeCheck from "@lucide/svelte/icons/badge-check";
  import Mail from "@lucide/svelte/icons/mail";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import { untrack } from "svelte";
  import { superForm } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { authClient } from "#lib/auth-client";
  import { toastAction, toastEnhance } from "#lib/toast";
  import type { PageData } from "./$types";
  import { profileUpdateSchema } from "./schema";
  import { syncUser } from "./sync.remote";

  const { data }: { data: PageData } = $props();

  const form = untrack(() =>
    superForm(data.profileUpdateForm, {
      validators: zodClient(profileUpdateSchema),
      dataType: "json",
      validationMethod: "onblur",
      // Syncing refreshes the page data, which must not throw away an unsaved email.
      applyAction: "never"
    })
  );

  const { form: formData, enhance, tainted, isTainted, submitting } = form;

  let syncing = $state(false);
  let sendingVerification = $state(false);
  let verificationSent = $state(false);

  async function sync() {
    syncing = true;
    await toastAction(
      syncUser().then(() => refreshAll()),
      {
        loading: "Syncing your username...",
        success: "Username synced. A changed skin can take a few minutes to show.",
        error: "Could not sync your username. Try again later."
      }
    );
    syncing = false;
  }

  async function sendVerification() {
    sendingVerification = true;
    verificationSent = await toastAction(
      authClient.sendVerificationEmail({
        email: data.user?.email ?? "",
        callbackURL: "/dashboard/settings/profile",
        fetchOptions: { throw: true }
      }),
      {
        loading: "Sending the verification email...",
        success: `Verification email sent to ${data.user?.email}. Open the link in it.`,
        error: "Could not send the verification email. Wait a minute and try again."
      }
    );
    sendingVerification = false;
  }
</script>

<form
  method="POST"
  action="?/updateEmail"
  use:enhance={toastEnhance({
    loading: "Requesting your email change...",
    success: data.user?.emailVerified
      ? "Click the link we sent to your current address, then the one we send to your new address."
      : "Click the link we sent to your new address to finish the change.",
    error: "Could not change your email. Try again later."
  })}
  class="flex flex-col gap-4 px-4 md:px-0">
  <div class="space-y-2">
    <Label for="username">Minecraft account</Label>
    <div class="text-sm text-muted-foreground">
      You can edit your Minecraft account on <Button
        href="https://www.minecraft.net/profile"
        target="_blank"
        variant="link"
        class="inline h-auto p-0">
        minecraft.net
      </Button>.
    </div>
    <div class="flex gap-4">
      <Input id="username" value={data.primaryMcAccount?.username} disabled type="text" autocomplete="username" />
      <Button variant="secondary" disabled={syncing || $submitting} onclick={sync}>
        {#if syncing}<Spinner data-icon="inline-start" />{:else}<RefreshCw data-icon="inline-start" />{/if}
        Sync
      </Button>
    </div>
  </div>
  <Form.Field {form} name="email">
    <Form.Control>
      {#snippet children({ props })}
        <div class="flex items-center gap-2">
          <Form.Label>Email</Form.Label>
          {#if data.user?.emailVerified}
            <Badge variant="secondary"><BadgeCheck data-icon="inline-start" /> Verified</Badge>
          {/if}
        </div>
        <Form.Description>
          You log in and reset your password with this address. Apps only see it if you allow it.
        </Form.Description>
        <div class="flex gap-2">
          <Input {...props} bind:value={$formData.email} type="email" autocomplete="email" class="flex-1" />
          {#if !data.user?.emailVerified}
            <Button
              variant="secondary"
              disabled={sendingVerification || verificationSent || $submitting}
              onclick={sendVerification}>
              {#if sendingVerification}<Spinner data-icon="inline-start" />{:else}<Mail data-icon="inline-start" />{/if}
              {verificationSent ? "Sent" : "Verify"}
            </Button>
          {/if}
        </div>
        <Form.FieldErrors variant="single" />
      {/snippet}
    </Form.Control>
  </Form.Field>

  <Form.Button disabled={!isTainted($tainted) || $submitting || syncing}>
    {#if $submitting}<Spinner data-icon="inline-start" />{/if}
    Update Email
  </Form.Button>
</form>
