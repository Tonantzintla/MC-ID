<script lang="ts">
  import * as Accordion from "$ui/accordion";
  import * as Alert from "$ui/alert";
  import { Checkbox } from "$ui/checkbox";
  import * as Form from "$ui/form";
  import { Input } from "$ui/input";
  import * as Select from "$ui/select";
  import { Textarea } from "$ui/textarea";
  import { untrack } from "svelte";
  import type { Infer, SuperForm } from "sveltekit-superforms";
  import type { AppSchema } from "./schema";
  import StringListField from "./string-list-field.svelte";

  const { appForm, isEdit }: { appForm: SuperForm<Infer<AppSchema>>; isEdit: boolean } = $props();
  const { form } = untrack(() => appForm);
  const applicationTypes = [
    { value: "web", label: "Web application" },
    { value: "native", label: "Native application" }
  ];
  const authMethods = [
    { value: "client_secret_basic", label: "Client secret (HTTP Basic)" },
    { value: "client_secret_post", label: "Client secret (POST body)" },
    { value: "none", label: "Public client (no secret)" },
    { value: "private_key_jwt", label: "Private key JWT" }
  ];
  const selectedApplicationType = $derived(
    applicationTypes.find((item) => item.value === $form.applicationType)?.label
  );
  const selectedAuthMethod = $derived(authMethods.find((item) => item.value === $form.tokenEndpointAuthMethod)?.label);
</script>

<Accordion.Root type="multiple" value={["authentication"]}>
  <Accordion.Item value="authentication" class="group/authentication">
    <div class="group-has-data-fs-error/authentication:text-destructive">
      <Accordion.Trigger>Client authentication</Accordion.Trigger>
    </div>
    <Accordion.Content class="flex flex-col gap-4">
      <Form.Field form={appForm} name="applicationType">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>Application type</Form.Label>
            <Select.Root type="single" bind:value={$form.applicationType}>
              <Select.Trigger {...props} class="w-full">{selectedApplicationType}</Select.Trigger>
              <Select.Content>
                <Select.Group>
                  {#each applicationTypes as item (item.value)}
                    <Select.Item value={item.value} label={item.label}>{item.label}</Select.Item>
                  {/each}
                </Select.Group>
              </Select.Content>
            </Select.Root>
          {/snippet}
        </Form.Control>
        <Form.FieldErrors />
      </Form.Field>
      <Form.Field form={appForm} name="tokenEndpointAuthMethod">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>Token endpoint authentication</Form.Label>
            <Select.Root
              type="single"
              bind:value={$form.tokenEndpointAuthMethod}
              disabled={isEdit}
              onValueChange={(value) => {
                if (value && value !== "private_key_jwt" && !isEdit) $form.jwks = "";
              }}>
              <Select.Trigger {...props} class="w-full">{selectedAuthMethod}</Select.Trigger>
              <Select.Content>
                <Select.Group>
                  {#each authMethods as item (item.value)}
                    <Select.Item value={item.value} label={item.label}>{item.label}</Select.Item>
                  {/each}
                </Select.Group>
              </Select.Content>
            </Select.Root>
          {/snippet}
        </Form.Control>
        <Form.FieldErrors />
      </Form.Field>
      <p class="text-sm text-muted-foreground">
        Use HTTP Basic for a server that can keep a secret. Browser and mobile apps should use a public client.
        Configure your OAuth library to use the exact authentication method selected here.
      </p>
      {#if isEdit}
        <p class="text-sm text-muted-foreground">
          The authentication method and public keys are fixed at registration. Create a new app to change them.
        </p>
      {/if}
      {#if $form.tokenEndpointAuthMethod === "private_key_jwt"}
        <Form.Field form={appForm} name="jwks">
          <Form.Control>
            {#snippet children({ props })}
              <Form.Label>Public JWKS</Form.Label>
              <Form.Description>
                Paste a JSON Web Key Set that contains only public signing keys. Keep private keys on your server.
              </Form.Description>
              <Textarea {...props} bind:value={$form.jwks} disabled={isEdit} rows={5} autocomplete="off" />
            {/snippet}
          </Form.Control>
          <Form.FieldErrors />
        </Form.Field>
      {/if}
      <Alert.Root>
        <Alert.Title>Authorization code with PKCE</Alert.Title>
        <Alert.Description>
          All apps require PKCE using S256. The response type is code and the OpenID subject type is public. Client
          credentials and device authorization are not enabled.
        </Alert.Description>
      </Alert.Root>
      <Form.Field form={appForm} name="dpopBoundAccessTokens">
        <Form.Control>
          {#snippet children({ props })}
            <div class="flex items-center gap-2">
              <Checkbox {...props} bind:checked={$form.dpopBoundAccessTokens} /><Form.Label>Require DPoP</Form.Label>
            </div>
            <Form.Description>
              Only enable this if your client sends DPoP proofs when requesting and using tokens.
            </Form.Description>
          {/snippet}
        </Form.Control>
        <Form.FieldErrors />
      </Form.Field>
    </Accordion.Content>
  </Accordion.Item>
  <Accordion.Item value="logout" class="group/logout">
    <div class="group-has-data-fs-error/logout:text-destructive">
      <Accordion.Trigger>Logout</Accordion.Trigger>
    </div>
    <Accordion.Content class="flex flex-col gap-4">
      <StringListField
        {appForm}
        name="postLogoutRedirectUris"
        legend="Post-logout redirect URIs"
        description="Allowed destinations after a user signs out through the OpenID logout endpoint. An administrator must enable end-session support for your app."
        itemLabel="Logout redirect URI"
        placeholder="https://example.com/signed-out"
        addLabel="Add logout URI" />
      <Form.Field form={appForm} name="backchannelLogoutUri">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>Back-channel logout URL</Form.Label>
            <Form.Description>
              Your public HTTPS endpoint for signed logout notifications. Leave empty if your app does not handle them.
            </Form.Description>
            <Input {...props} bind:value={$form.backchannelLogoutUri} type="url" />
          {/snippet}
        </Form.Control>
        <Form.FieldErrors />
      </Form.Field>
      <Form.Field form={appForm} name="backchannelLogoutSessionRequired">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>Include session ID in logout notifications</Form.Label>
            <Form.Description>Request the session identifier (sid) in backchannel logout tokens.</Form.Description>
            <Checkbox {...props} bind:checked={$form.backchannelLogoutSessionRequired} />
          {/snippet}
        </Form.Control>
        <Form.FieldErrors />
      </Form.Field>
    </Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
