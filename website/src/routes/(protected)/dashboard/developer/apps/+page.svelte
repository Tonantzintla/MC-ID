<script lang="ts">
  import { resolve } from "$app/paths";
  import OauthAppAvatar from "$components/oauth-app-avatar.svelte";
  import * as Alert from "$ui/alert";
  import { Button } from "$ui/button";
  import * as Card from "$ui/card";
  import { CopyButton } from "$ui/extras/copy-button";
  import * as Password from "$ui/extras/password";
  import AlertCircle from "@lucide/svelte/icons/alert-circle";
  import { createBotttsNeutralAvatar } from "#lib/avatar";
  import type { MCIDOAuthClient } from "#lib/types/oauth";
  import type { PageProps } from "./$types";
  import AppForm from "./app-form.svelte";

  const { data, form }: PageProps = $props();
  const createdApp = $derived(form?.createdApp);
  const emailVerified = $derived(data.user?.emailVerified ?? false);
</script>

<div class="@container mx-auto flex max-w-xl flex-col justify-start gap-8 self-center px-2 py-6 md:px-0">
  {#if !emailVerified}
    <Alert.Root>
      <AlertCircle />
      <Alert.Title>Verify your email address</Alert.Title>
      <Alert.Description>
        You can create apps once your email address is verified. Check your inbox for the verification email.
      </Alert.Description>
    </Alert.Root>
  {/if}
  <Card.Root class="w-full bg-background">
    <Card.Header>
      <Card.Title>Apps</Card.Title>
    </Card.Header>

    <Card.Content>
      {#if createdApp}
        <div class="flex flex-col gap-4">
          <Alert.Root>
            <Alert.Title>App created</Alert.Title>
            <Alert.Description>
              {#if createdApp.client_secret}
                Copy your secret now and store it securely. It will not be shown again after you leave this page.
              {:else}
                This authentication method does not use a client secret.
              {/if}
            </Alert.Description>
          </Alert.Root>
          <div class="flex flex-col gap-2">
            <p class="text-sm leading-none font-medium">Client ID</p>
            <CopyButton text={createdApp.client_id} variant="outline" class="w-full justify-start">
              <span class="truncate">{createdApp.client_id}</span>
            </CopyButton>
          </div>
          {#if createdApp.client_secret}
            <div class="flex flex-col gap-2">
              <p class="text-sm leading-none font-medium">Client secret</p>
              <Password.Root>
                <Password.Input value={createdApp.client_secret} readonly autocomplete="off" aria-label="Client secret">
                  <Password.Copy />
                  <Password.ToggleVisibility />
                </Password.Input>
              </Password.Root>
            </div>
          {/if}
          <Button href={resolve("/(protected)/dashboard/developer/apps/[id]", { id: createdApp.client_id })}>
            Configure app and view integration details
          </Button>
        </div>
      {:else}
        <div inert={!emailVerified} class={{ "opacity-50": !emailVerified }}>
          <AppForm {data} />
        </div>
      {/if}
    </Card.Content>
    <div class="grid grid-cols-1 gap-4 px-6 py-6 @lg:grid-cols-2">
      {#each data.appsData as app (app.client_id)}
        {@render appCard(app)}
      {/each}
    </div>
  </Card.Root>
</div>

{#snippet appCard(app: MCIDOAuthClient)}
  {@const backgroundColor = app.logo_uri
    ? undefined
    : createBotttsNeutralAvatar(app.client_id).toJSON().options.backgroundColor?.[0]}
  <a
    href={resolve("/(protected)/dashboard/developer/apps/[id]", { id: app.client_id })}
    class="block rounded-4xl outline-none focus-visible:ring-3 focus-visible:ring-ring/30">
    <Card.Root class="gap-2 truncate p-0 pb-2">
      <div class="bg-(--bgColor,transparent)" style:--bgColor={backgroundColor}>
        <OauthAppAvatar
          client_id={app.client_id}
          client_name={app.client_name}
          logo_uri={app.logo_uri}
          class="pointer-events-none mx-auto size-40 select-none" />
      </div>
      <Card.Header class="my-0 items-center justify-center text-center">
        <Card.Title><span class="block text-lg">{app.client_name}</span></Card.Title>
      </Card.Header>

      <Card.Description class="w-full text-center">
        <span class="block truncate px-6">{app.description || "No description provided."}</span>
      </Card.Description>
    </Card.Root>
  </a>
{/snippet}
