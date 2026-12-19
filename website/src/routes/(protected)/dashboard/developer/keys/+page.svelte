<script lang="ts">
  import { page } from "$app/state";
  import * as Avatar from "$ui/avatar";
  import * as Card from "$ui/card";
  import * as Password from "$ui/extras/password";
  import { tz } from "@date-fns/tz";
  import AlertCircle from "@lucide/svelte/icons/alert-circle";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { formatDistanceStrict } from "date-fns";
  import { onMount } from "svelte";
  import { toast } from "svelte-sonner";
  import { authClient } from "#lib/auth-client";
  import { createBotttsNeutralAvatar } from "#lib/avatar";
  import * as Alert from "#lib/components/ui/alert";
  import { Button } from "#lib/components/ui/button";
  import { Spinner } from "#lib/components/ui/spinner";
  import type { PageProps } from "./$types";
  import { deleteApiKey, getApiKeys } from "./apiKeys.remote";
  import KeyForm from "./key-form.svelte";
  import { type ApiKey } from "./types";

  const { data }: PageProps = $props();

  const session = authClient.useSession();
  const emailVerified = $derived($session.data?.user?.emailVerified ?? false);

  const allApiKeys = getApiKeys();
  let currentTime = $state(new Date());
  let changingApiKeys = $state(false);
  let deletedKeyIds = $state<string[]>([]);
  const createdKey = $derived(
    page.form?.createdKey && !deletedKeyIds.includes(page.form.createdKey.id) ? page.form.createdKey : null
  );

  async function removeKey(id: string) {
    if (changingApiKeys) return;
    changingApiKeys = true;
    const toastId = toast.loading("Deleting key...");
    try {
      await deleteApiKey(id);
      deletedKeyIds.push(id);
      toast.success("Key deleted successfully!", { id: toastId });
    } catch {
      toast.error("Failed to delete key", { id: toastId });
    } finally {
      changingApiKeys = false;
    }
  }

  onMount(() => {
    const interval = setInterval(() => {
      currentTime = new Date();
    }, 1000); // Update every second

    return () => clearInterval(interval);
  });
</script>

<div class="@container mx-auto flex max-w-xl flex-col justify-start gap-8 self-center px-2 py-6 md:px-0">
  {#if !emailVerified}
    <Alert.Root>
      <AlertCircle class="h-4 w-4" />
      <Alert.Title>Email Verification Required</Alert.Title>
      <Alert.Description>
        You must verify your email address before you can create API keys. Please check your inbox for a verification
        email.
      </Alert.Description>
    </Alert.Root>
  {/if}
  <Alert.Root class="flex items-start">
    <AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
    <div class="min-w-0 space-y-1.5">
      <Alert.Title>Heads up!</Alert.Title>
      <Alert.Description>
        <p>API keys are for when you want to access our API directly, aka Headless mode.</p>
        <p>
          Headless mode is not recommended for most users. Check our documentation for the differences between Headless
          and our standard mode.
        </p>
      </Alert.Description>
    </div>
  </Alert.Root>
  <div
    class="w-full data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-[disabled=true]:select-none"
    data-disabled={!emailVerified}>
    <Card.Root class="w-full bg-background">
      <Card.Header>
        <Card.Title>API Keys</Card.Title>
        <Card.Description>Manage your API Keys</Card.Description>
      </Card.Header>

      <Card.Content>
        <KeyForm {data} />
      </Card.Content>

      <svelte:boundary>
        {@const apiKeys = await allApiKeys}
        {#if apiKeys.length > 0 || createdKey}
          <div class="grid grid-cols-1 gap-4 px-6 py-6">
            {#if createdKey}
              {@render keyCard(createdKey)}
            {/if}
            {#each apiKeys.filter((apiKey) => apiKey.id !== createdKey?.id && !deletedKeyIds.includes(apiKey.id)) as apiKey (apiKey.id)}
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
</div>

{#snippet keyCard(apiKey: ApiKey & { key?: string; permissions?: { [key: string]: string[] } | null })}
  {@const avatar = createBotttsNeutralAvatar(apiKey.id)}
  <Card.Root class="relative gap-0 space-y-2 truncate p-0 pb-2">
    <Button
      type="button"
      variant="secondary"
      size="sm"
      class="group absolute top-2 right-2 aspect-square h-auto"
      disabled={changingApiKeys}
      onclick={() => removeKey(apiKey.id)}
      aria-label="Delete API Key">
      <Trash2 class="opacity-50 transition-opacity duration-300 group-hover:opacity-100 hover:text-destructive" />
    </Button>
    <div class="bg-(--bgColor,transparent)" style:--bgColor={avatar.toJSON().options.backgroundColor?.[0]}>
      <Avatar.Root
        class="pointer-events-none mx-auto flex size-40 flex-shrink-0 justify-center rounded-none select-none after:rounded-none after:border-0">
        <Avatar.Image src={avatar.toDataUri()} alt="App Avatar" class="size-full rounded-none" />
        <Avatar.Fallback class="rounded-none">{apiKey.name?.slice(0, 2).toUpperCase()}</Avatar.Fallback>
      </Avatar.Root>
    </div>
    <Card.Header class="my-0 items-center justify-center text-center">
      <Card.Title><span class="block text-lg">{apiKey.name}</span></Card.Title>
    </Card.Header>

    {#if apiKey.key}
      <Card.Content class="space-y-2">
        <Alert.Root class="mt-2">
          <AlertCircle class="h-4 w-4" />
          <Alert.Title>Important!</Alert.Title>
          <Alert.Description>
            This is the only time you will see your API key. Make sure to copy it now and store it securely.
          </Alert.Description>
        </Alert.Root>

        <Password.Root class="w-full">
          <Password.Input value={apiKey.key} readonly autocomplete="off" id="secret">
            <Password.Copy />
            <Password.ToggleVisibility />
          </Password.Input>
        </Password.Root>
      </Card.Content>
    {/if}

    <Card.Footer>
      {#if apiKey.createdAt && apiKey.updatedAt}
        {@const isSameTime = new Date(apiKey.createdAt).getTime() === new Date(apiKey.updatedAt).getTime()}
        <Card.Description class="mx-auto">
          <span class="block text-xs">
            {isSameTime ? "Created" : "Updated"}
            {formatDistanceStrict(isSameTime ? apiKey.createdAt : apiKey.updatedAt, currentTime, {
              addSuffix: true,
              in: tz(Intl.DateTimeFormat().resolvedOptions().timeZone)
            })}
          </span>
        </Card.Description>
      {/if}
    </Card.Footer>
  </Card.Root>
{/snippet}
