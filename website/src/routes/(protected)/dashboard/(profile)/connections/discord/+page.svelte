<script lang="ts">
  import { refreshAll } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import * as Alert from "$ui/alert";
  import * as Avatar from "$ui/avatar";
  import { Button } from "$ui/button";
  import * as Empty from "$ui/empty";
  import { CopyButton } from "$ui/extras/copy-button";
  import { Spinner } from "$ui/spinner";
  import CircleX from "@lucide/svelte/icons/circle-x";
  import MessageCircleOffIcon from "@lucide/svelte/icons/message-circle-off";
  import UserRound from "@lucide/svelte/icons/user-round";
  import { toast } from "svelte-sonner";
  import { authClient } from "#lib/auth-client";
  import { toastAction } from "#lib/toast";
  import type { PageProps } from "./$types";
  import { unlinkDiscord } from "./discord.remote";

  const { data }: PageProps = $props();

  const account = $derived(data.discordAccount);
  const callbackError = $derived(page.url.searchParams.get("error"));
  const callbackErrorMessage = $derived.by(() => {
    switch (callbackError) {
      case "access_denied":
        return "Discord authorization was cancelled. You can try linking again.";
      case "account_already_linked_to_different_user":
        return "This Discord account is already linked to another MC-ID account.";
      default:
        return "Discord linking failed. Please try again.";
    }
  });
  let pending = $state(false);

  async function linkDiscord() {
    if (pending) return;
    pending = true;
    try {
      const callbackURL = new URL(resolve("dashboard/connections/discord"), page.url.origin).href;
      const result = await authClient.linkSocial({
        provider: "discord",
        callbackURL,
        errorCallbackURL: callbackURL
      });
      if (result.error) throw new Error(result.error.message || "Unable to link Discord.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to link Discord.");
    } finally {
      pending = false;
    }
  }

  async function unlink() {
    pending = true;
    await toastAction(
      unlinkDiscord().then(() => refreshAll()),
      {
        loading: "Unlinking your Discord account...",
        success: "Discord account unlinked",
        error: "Could not unlink your Discord account. Try again later."
      }
    );
    pending = false;
  }
</script>

{#if callbackError}
  <Alert.Root class="border-destructive">
    <CircleX />
    <Alert.Title>Discord linking unsuccessful</Alert.Title>
    <Alert.Description>{callbackErrorMessage}</Alert.Description>
  </Alert.Root>
{/if}

{#if account}
  <div class="relative isolate flex w-full flex-col overflow-clip rounded-lg border-2 bg-card">
    <div class="relative">
      <Avatar.Root class="relative z-20 aspect-video size-full max-h-64 overflow-clip rounded-none after:border-0">
        <Avatar.Image
          class="pointer-events-none size-full rounded-none object-cover select-none"
          src={account.banner
            ? `https://cdn.discordapp.com/banners/${account.discordId}/${account.banner}?size=512&animated=true`
            : undefined}
          alt="" />
        <Avatar.Fallback class="size-full rounded-none bg-muted/20">
          {#snippet child({ props })}
            <div {...props}></div>
          {/snippet}
        </Avatar.Fallback>
      </Avatar.Root>
      <div
        class="pointer-events-none absolute bottom-0 left-4 z-30 size-44 translate-y-16 overflow-hidden rounded-full bg-card p-2 select-none">
        <Avatar.Root class="size-full after:border-0">
          <Avatar.Image
            loading="lazy"
            class="rounded-full"
            src={account.avatar
              ? `https://cdn.discordapp.com/avatars/${account.discordId}/${account.avatar}?size=256&animated=true`
              : (account.image ?? undefined)}
            alt="" />

          <Avatar.Fallback class="flex items-center justify-center rounded-full bg-black select-none">
            <UserRound />
          </Avatar.Fallback>
        </Avatar.Root>
      </div>
    </div>
    <div class="relative mt-16 flex items-center gap-4 p-4">
      <div class="flex flex-col gap-1 break-all">
        {#if account.username}
          <p class="text-2xl font-semibold">{account.name}</p>
          <span class="text-sm">{account.username}</span>
        {:else}
          <p class="font-semibold break-normal">Your Discord profile could not be loaded.</p>
          <p class="text-sm break-normal text-muted-foreground">
            Try again later. If it keeps failing, unlink Discord and link it again.
          </p>
        {/if}
        <div class="flex items-center gap-1 text-muted-foreground">
          <p class="text-sm">{account.discordId}</p>
          <CopyButton text={account.discordId} variant="ghost" size="sm" class="-my-2" />
        </div>
        <Button class="mt-4" variant="destructive" disabled={pending} onclick={unlink}>
          {#if pending}<Spinner data-icon="inline-start" />{/if}
          Unlink Discord Account
        </Button>
      </div>
    </div>
  </div>
{:else}
  <div class="flex rounded-2xl border border-dashed">
    <Empty.Root>
      <Empty.Header>
        <Empty.Media variant="icon">
          <MessageCircleOffIcon />
        </Empty.Media>
        <Empty.Title>No Discord Account Linked</Empty.Title>
        <Empty.Description>Apps can see your Discord ID if you approve it.</Empty.Description>
      </Empty.Header>
      <Empty.Content>
        <div class="flex gap-2">
          <Button disabled={pending} onclick={linkDiscord}>
            {#if pending}<Spinner data-icon="inline-start" />{/if}
            Link Discord Account
          </Button>
        </div>
      </Empty.Content>
    </Empty.Root>
  </div>
{/if}
