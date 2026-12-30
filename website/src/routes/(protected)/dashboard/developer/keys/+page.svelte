<script lang="ts">
  import ConfirmDialog from "$components/confirm-dialog.svelte";
  import { DateTooltip } from "$components/data-table";
  import * as Alert from "$ui/alert";
  import * as Avatar from "$ui/avatar";
  import { Button } from "$ui/button";
  import * as Card from "$ui/card";
  import * as Password from "$ui/extras/password";
  import { Spinner } from "$ui/spinner";
  import AlertCircle from "@lucide/svelte/icons/alert-circle";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { createBotttsNeutralAvatar } from "#lib/avatar";
  import type { PageProps } from "./$types";
  import { deleteApiKey, getApiKeys } from "./api-keys.remote";
  import KeyForm from "./key-form.svelte";

  const { data, form }: PageProps = $props();
  const emailVerified = $derived(data.user?.emailVerified ?? false);

  let deletedKeyIds = $state<string[]>([]);
  const createdKey = $derived(
    form?.createdKey && !deletedKeyIds.includes(form.createdKey.id) ? form.createdKey : undefined
  );
</script>

<div class="@container mx-auto flex max-w-xl flex-col justify-start gap-8 self-center px-2 py-6 md:px-0">
  {#if !emailVerified}
    <Alert.Root>
      <AlertCircle />
      <Alert.Title>Verify your email address</Alert.Title>
      <Alert.Description>
        You can create API keys once your email address is verified. Check your inbox for the verification email.
      </Alert.Description>
    </Alert.Root>
  {/if}
  <Alert.Root>
    <AlertCircle />
    <Alert.Title>Most sites should register an app instead</Alert.Title>
    <Alert.Description>
      API keys are for the headless flow, where your own server checks the code.
      <a href="https://docs.mc-id.com/advanced/headless-flow/#headless-flow-vs-standard-oidc-flow">
        Compare the two flows
      </a>
    </Alert.Description>
  </Alert.Root>
  <Card.Root class="w-full bg-background">
    <Card.Header>
      <Card.Title>API Keys</Card.Title>
    </Card.Header>

    <Card.Content>
      <div inert={!emailVerified} class={{ "opacity-50": !emailVerified }}>
        <KeyForm {data} />
      </div>
    </Card.Content>

    {#if createdKey}
      <div class="px-6 pt-6">
        {@render keyCard(createdKey)}
      </div>
    {/if}

    <svelte:boundary>
      {@const apiKeys = await getApiKeys()}
      {@const listedKeys = apiKeys.filter((apiKey) => apiKey.id !== createdKey?.id)}
      {#if listedKeys.length > 0}
        <div class="grid grid-cols-1 gap-4 px-6 py-6">
          {#each listedKeys as apiKey (apiKey.id)}
            {@render keyCard(apiKey)}
          {/each}
        </div>
      {/if}
      {#snippet pending()}
        <div class="flex w-full items-center justify-center py-10"><Spinner /></div>
      {/snippet}
      {#snippet failed()}
        <p class="px-6 py-4 text-destructive">Failed to load your API keys. Please try again later.</p>
      {/snippet}
    </svelte:boundary>
  </Card.Root>
</div>

{#snippet keyCard(apiKey: Awaited<ReturnType<typeof getApiKeys>>[number] & { key?: string })}
  {@const avatar = createBotttsNeutralAvatar(apiKey.id)}
  <Card.Root class="relative gap-0 space-y-2 truncate p-0 pb-2">
    <ConfirmDialog
      title="Delete this API key?"
      description="Requests that use {apiKey.name} stop working right away. This can't be undone."
      confirm="Delete Key"
      action={async () => {
        await deleteApiKey(apiKey.id);
        deletedKeyIds.push(apiKey.id);
      }}
      toasts={{
        loading: "Deleting your key...",
        success: "Key deleted",
        error: "Could not delete the key. Try again."
      }}>
      {#snippet trigger(props)}
        <Button
          {...props}
          variant="secondary"
          size="sm"
          class="group absolute top-2 right-2 aspect-square h-auto"
          aria-label="Delete API key {apiKey.name}">
          <Trash2
            class="opacity-50 transition-opacity duration-300 group-hover:text-destructive group-hover:opacity-100" />
        </Button>
      {/snippet}
    </ConfirmDialog>
    <div class="bg-(--bgColor,transparent)" style:--bgColor={avatar.toJSON().options.backgroundColor?.[0]}>
      <Avatar.Root
        class="pointer-events-none mx-auto flex size-40 justify-center rounded-none select-none after:rounded-none after:border-0">
        <Avatar.Image src={avatar.toDataUri()} alt="" class="size-full rounded-none" />
        <Avatar.Fallback class="rounded-none">{apiKey.name?.slice(0, 2).toUpperCase()}</Avatar.Fallback>
      </Avatar.Root>
    </div>
    <Card.Header class="my-0 items-center justify-center text-center">
      <Card.Title><span class="block text-lg">{apiKey.name}</span></Card.Title>
      {#if apiKey.start}
        <Card.Description><span class="font-mono">{apiKey.start}...</span></Card.Description>
      {/if}
    </Card.Header>

    {#if apiKey.key}
      <Card.Content class="space-y-2">
        <Alert.Root class="mt-2">
          <AlertCircle />
          <Alert.Title>Copy your key now</Alert.Title>
          <Alert.Description>
            Store it securely. It will not be shown again after you leave this page.
          </Alert.Description>
        </Alert.Root>

        <Password.Root class="w-full">
          <Password.Input value={apiKey.key} readonly autocomplete="off" aria-label="API key">
            <Password.Copy />
            <Password.ToggleVisibility />
          </Password.Input>
        </Password.Root>
      </Card.Content>
    {/if}

    <Card.Footer class="flex-wrap justify-center gap-x-4">
      <span class="text-muted-foreground">Created <DateTooltip date={apiKey.createdAt} size="xs" /></span>
      {#if apiKey.lastRequest}
        <span class="text-muted-foreground">Last used <DateTooltip date={apiKey.lastRequest} size="xs" /></span>
      {:else}
        <span class="text-muted-foreground">Never used</span>
      {/if}
    </Card.Footer>
  </Card.Root>
{/snippet}
