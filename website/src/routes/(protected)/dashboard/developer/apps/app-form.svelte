<script lang="ts">
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import ConfirmDialog from "$components/confirm-dialog.svelte";
  import OauthAppAvatar from "$components/oauth-app-avatar.svelte";
  import * as Accordion from "$ui/accordion";
  import * as Alert from "$ui/alert";
  import { Button } from "$ui/button";
  import { Checkbox } from "$ui/checkbox";
  import { CopyButton } from "$ui/extras/copy-button";
  import * as Password from "$ui/extras/password";
  import * as Form from "$ui/form";
  import { Input } from "$ui/input";
  import { Spinner } from "$ui/spinner";
  import { Textarea } from "$ui/textarea";
  import type { OAuthClient } from "@better-auth/oauth-provider";
  import AlertCircle from "@lucide/svelte/icons/alert-circle";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import { Debounced } from "runed";
  import { untrack } from "svelte";
  import { slide } from "svelte/transition";
  import { superForm, type Infer, type SuperValidated } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { Scope, scopes } from "#lib/scopes";
  import { toastEnhance } from "#lib/toast";
  import { deleteApp, resetSecret } from "./[id]/app.remote";
  import ProtocolFields from "./protocol-fields.svelte";
  import { appSchema, type AppSchema } from "./schema";
  import StringListField from "./string-list-field.svelte";

  const { data }: { data: { appForm: SuperValidated<Infer<AppSchema>>; appData?: OAuthClient } } = $props();
  const { appData } = $derived(data);
  const isEdit = $derived(!!appData);

  let appSecret = $state<string>();

  const emailVerified = $derived(page.data.user?.emailVerified ?? false);

  // Superforms owns its stores and page subscriptions for the component lifetime.
  const appForm = untrack(() =>
    superForm(data.appForm, {
      validators: zodClient(appSchema),
      dataType: "json",
      validationMethod: "onblur",
      invalidateAll: isEdit ? "pessimistic" : true
    })
  );

  const {
    form: appFormData,
    enhance: appEnhance,
    tainted: appTainted,
    isTainted: appIsTainted,
    submitting: appSubmitting,
    errors: appErrors
  } = appForm;

  const logoPreview = new Debounced(() => ($appErrors.logoUrl ? undefined : $appFormData.logoUrl), 300);

  const usesClientSecret = $derived(
    $appFormData.tokenEndpointAuthMethod === "client_secret_basic" ||
      $appFormData.tokenEndpointAuthMethod === "client_secret_post"
  );

  function addItem(value: Scope) {
    $appFormData.scopes = [...$appFormData.scopes, value];
  }

  function removeItem(value: Scope) {
    $appFormData.scopes = $appFormData.scopes.filter((i) => i !== value);
  }

  const urlErrors = $derived(Object.values($appErrors.redirectUris ?? {}).some((uri) => uri !== undefined));
  const contactErrors = $derived(Object.values($appErrors.contacts ?? {}).some((email) => email !== undefined));
  const saveDisabled = $derived(
    !appIsTainted($appTainted) || urlErrors || contactErrors || $appSubmitting || (!isEdit && !emailVerified)
  );
</script>

<form
  method="POST"
  action={isEdit ? "?/editApp" : "?/createApp"}
  use:appEnhance={toastEnhance({
    loading: isEdit ? "Saving your app..." : "Creating your app...",
    success: isEdit ? "App updated" : "App created",
    error: isEdit ? "Could not save the app. Try again." : "Could not create the app. Try again."
  })}
  class="relative flex flex-col gap-4 px-4 md:px-0">
  {#if page.form?.error}
    <Alert.Root class="border-destructive">
      <AlertCircle />
      <Alert.Title>Could not save app</Alert.Title>
      <Alert.Description>{page.form.error}</Alert.Description>
    </Alert.Root>
  {/if}
  {#if appData}
    <OauthAppAvatar
      client_id={appData.client_id}
      client_name={appData.client_name}
      logo_uri={logoPreview.current}
      class="pointer-events-none mx-auto size-16 select-none" />

    <div class="flex flex-col gap-2">
      <p class="text-sm leading-none font-medium">Client ID</p>
      <p class="text-sm text-muted-foreground">Your app's public identifier. It can't be changed.</p>
      <CopyButton text={appData.client_id} variant="outline" class="w-full justify-start">
        <span class="font-mono text-sm font-light">{appData.client_id}</span>
      </CopyButton>
    </div>
    {#if usesClientSecret}
      <div class="flex flex-col gap-2">
        <p class="text-sm leading-none font-medium">Client secret</p>
        <p class="text-sm text-muted-foreground">Shown once. Lost it? Reset it to get a new one.</p>
        {#if appSecret}
          <div class="flex flex-col gap-2" transition:slide>
            <Alert.Root>
              <Alert.Title>Copy your new secret now</Alert.Title>
              <Alert.Description>
                Store it securely. It will not be shown again after you leave this page.
              </Alert.Description>
            </Alert.Root>
            <Password.Root>
              <Password.Input value={appSecret} readonly autocomplete="off" aria-label="Client secret">
                <Password.Copy />
                <Password.ToggleVisibility />
              </Password.Input>
            </Password.Root>
          </div>
        {/if}
        <ConfirmDialog
          title="Reset the client secret?"
          description="The current secret stops working right away. Sign-in on your site fails until it uses the new one."
          confirm="Reset Secret"
          action={async () => (appSecret = await resetSecret(appData.client_id))}
          toasts={{
            loading: "Resetting your client secret...",
            success: "Client secret reset",
            error: "Could not reset the client secret. Try again."
          }}>
          {#snippet trigger(props)}
            <Button {...props} class="group" variant="secondary" disabled={$appSubmitting}>
              <RefreshCw class="size-4 transition-transform duration-300 group-hover:rotate-90" />
              Reset Secret
            </Button>
          {/snippet}
        </ConfirmDialog>
      </div>
    {/if}
  {/if}
  <Form.Field form={appForm} name="name">
    <Form.Control>
      {#snippet children({ props })}
        <Form.Label>App Name</Form.Label>
        <Form.Description>Users see this name on the consent screen.</Form.Description>
        <Input {...props} bind:value={$appFormData.name} maxlength={32} type="text" autocomplete="off" />
        <Form.FieldErrors variant="single" />
      {/snippet}
    </Form.Control>
  </Form.Field>

  <Form.Field form={appForm} name="uri">
    <Form.Control>
      {#snippet children({ props })}
        <Form.Label>URI</Form.Label>
        <Form.Description>Your app's website. Users see this link on the consent screen.</Form.Description>
        <Input {...props} bind:value={$appFormData.uri} type="url" autocomplete="url" />
        <Form.FieldErrors variant="single" />
      {/snippet}
    </Form.Control>
  </Form.Field>

  <ProtocolFields {appForm} {isEdit} />

  <Accordion.Root type="single">
    <Accordion.Item value="redirect-uris" class="group/redirect-uris">
      <div class="group-has-data-fs-error/redirect-uris:text-destructive">
        <Accordion.Trigger>Redirect URIs</Accordion.Trigger>
      </div>
      <Accordion.Content>
        <StringListField
          {appForm}
          name="redirectUris"
          description="These are the URIs that your app can redirect to after a user authorizes it. Make sure to include all the URIs that your app will use."
          itemLabel="Redirect URI"
          placeholder="http://localhost:3000/cb"
          addLabel="Add URL" />
      </Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="contact-emails" class="group/contact-emails">
      <div class="group-has-data-fs-error/contact-emails:text-destructive">
        <Accordion.Trigger>Contact Emails</Accordion.Trigger>
      </div>
      <Accordion.Content>
        <StringListField
          {appForm}
          name="contacts"
          description="MC-ID uses these addresses to contact you about your app. Users don't see them."
          itemLabel="Contact email"
          placeholder="contact@example.com"
          addLabel="Add contact" />
      </Accordion.Content>
    </Accordion.Item>

    <Accordion.Item value="scopes" class="group/scopes">
      <div class="group-has-data-fs-error/scopes:text-destructive">
        <Accordion.Trigger>Scopes</Accordion.Trigger>
      </div>
      <Accordion.Content>
        <Form.Fieldset form={appForm} name="scopes">
          <div class="flex flex-col gap-2">
            {#each scopes as scope (scope.value)}
              {@const checked = $appFormData.scopes.includes(scope.value)}
              <div class="flex items-start gap-3">
                <Form.Control>
                  {#snippet children({ props })}
                    <Checkbox
                      {...props}
                      {checked}
                      value={scope.value}
                      onCheckedChange={(v) => {
                        if (v) {
                          addItem(scope.value);
                        } else {
                          removeItem(scope.value);
                        }
                      }} />
                    <div class="flex flex-col gap-1">
                      <Form.Label>
                        <span class="font-normal">{scope.label}</span>
                      </Form.Label>
                      <Form.Description>
                        {scope.description}
                      </Form.Description>
                    </div>
                  {/snippet}
                </Form.Control>
              </div>
            {/each}
            <Form.FieldErrors />
          </div>
        </Form.Fieldset>
      </Accordion.Content>
    </Accordion.Item>

    <Accordion.Item value="metadata" class="group/metadata">
      <div class="group-has-data-fs-error/metadata:text-destructive">
        <Accordion.Trigger>Metadata</Accordion.Trigger>
      </div>
      <Accordion.Content class="flex flex-col gap-4">
        <Form.Field form={appForm} name="description">
          <Form.Control>
            {#snippet children({ props })}
              <Form.Label>Description</Form.Label>
              <Form.Description>A short description of your app. Users see it on the consent screen.</Form.Description>
              <Textarea
                {...props}
                class="max-h-50"
                bind:value={$appFormData.description}
                autocomplete="off"
                placeholder="Describe your app in a few words" />
              <Form.FieldErrors variant="single" />
            {/snippet}
          </Form.Control>
        </Form.Field>
        <Form.Field form={appForm} name="logoUrl">
          <Form.Control>
            {#snippet children({ props })}
              <Form.Label>Logo URL</Form.Label>
              <Form.Description>Must have the same origin as your website URI.</Form.Description>
              <Input {...props} bind:value={$appFormData.logoUrl} type="url" autocomplete="url" />
              <Form.FieldErrors variant="single" />
            {/snippet}
          </Form.Control>
        </Form.Field>
        <Form.Field form={appForm} name="tosUri">
          <Form.Control>
            {#snippet children({ props })}
              <Form.Label>Terms of Service URL</Form.Label>
              <Input {...props} bind:value={$appFormData.tosUri} type="url" autocomplete="url" />
              <Form.FieldErrors variant="single" />
            {/snippet}
          </Form.Control>
        </Form.Field>
        <Form.Field form={appForm} name="policyUri">
          <Form.Control>
            {#snippet children({ props })}
              <Form.Label>Privacy Policy URL</Form.Label>
              <Input {...props} bind:value={$appFormData.policyUri} type="url" autocomplete="url" />
              <Form.FieldErrors variant="single" />
            {/snippet}
          </Form.Control>
        </Form.Field>
      </Accordion.Content>
    </Accordion.Item>
  </Accordion.Root>

  <Form.Button disabled={saveDisabled}>
    {#if $appSubmitting}<Spinner data-icon="inline-start" />{/if}
    Save
  </Form.Button>
</form>

{#if appData}
  <div class="flex flex-col px-4 md:px-0">
    <ConfirmDialog
      title="Delete this app?"
      description="People can no longer sign in to {appData.client_name} with MC-ID. This can't be undone."
      confirm="Delete App"
      action={async () => {
        await deleteApp(appData.client_id);
        await goto(resolve("/(protected)/dashboard/developer/apps"), { refreshAll: true });
      }}
      toasts={{
        loading: "Deleting your app...",
        success: "App deleted",
        error: "Could not delete the app. Try again."
      }}>
      {#snippet trigger(props)}
        <Button {...props} class="mt-2" variant="destructive">Delete App</Button>
      {/snippet}
    </ConfirmDialog>
  </div>
{/if}
