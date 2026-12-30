<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import MinecraftAvatar from "$components/minecraft-avatar.svelte";
  import OauthAppAvatar from "$components/oauth-app-avatar.svelte";
  import AppDetails from "$components/oauth/app-details.svelte";
  import InfoItem from "$components/oauth/info-item.svelte";
  import ScopeItem from "$components/oauth/scope-item.svelte";
  import { Button } from "$ui/button";
  import * as Card from "$ui/card";
  import * as Empty from "$ui/empty";
  import * as Popover from "$ui/popover";
  import { ScrollArea } from "$ui/scroll-area";
  import { Spinner } from "$ui/spinner";
  import BadgeCheck from "@lucide/svelte/icons/badge-check";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import CircleX from "@lucide/svelte/icons/circle-x";
  import Ellipsis from "@lucide/svelte/icons/ellipsis";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import { toast } from "svelte-sonner";
  import { authClient } from "#lib/auth-client";
  import { scopes } from "#lib/scopes";
  import type { PageProps } from "./$types";

  const { data }: PageProps = $props();

  let pending = $state<"accept" | "decline">();

  async function decide(accept: boolean, scope: string[]) {
    pending = accept ? "accept" : "decline";
    // The client adds the signed query from the address bar and follows the redirect back to the app.
    const { error } = await authClient.oauth2
      .consent({ accept, scope: scope.join(" ") })
      .catch(() => ({ error: { status: 500 } }));
    if (error) {
      toast.error(
        error.status < 500
          ? "This sign-in request is invalid or has expired. Go back to the app and start again."
          : "Could not send your choice. Check your connection and try again."
      );
    }
    pending = undefined;
  }
</script>

<div class="@container mx-auto flex max-w-xl flex-col justify-start gap-8 self-center px-2 py-6 md:px-0">
  {#if data.error !== undefined}
    <div class="flex h-full flex-1 flex-col rounded-2xl bg-linear-to-b from-muted/50 from-30% to-background">
      <Empty.Root class="h-full">
        <Empty.Header>
          <Empty.Media variant="icon">
            <CircleX />
          </Empty.Media>
          <Empty.Title>{data.error}</Empty.Title>
          <Empty.Description>{data.description}</Empty.Description>
        </Empty.Header>
        <Empty.Content>
          <Button href={resolve("dashboard")} variant="secondary">Go to Dashboard</Button>
        </Empty.Content>
      </Empty.Root>
    </div>
  {:else}
    {@const { app, scope, requestedClaims } = data}
    <Card.Root>
      <Card.Header>
        <div class="pointer-events-none flex flex-nowrap items-center justify-center gap-4 select-none">
          <OauthAppAvatar
            client_id={app.clientId}
            client_name={app.name}
            logo_uri={app.icon}
            class="size-16 sm:size-24" />

          <div class="flex size-12 items-center justify-center sm:size-24">
            <Ellipsis class="opacity-30" />
          </div>

          <MinecraftAvatar account={page.data.primaryMcAccount} class="size-16 sm:size-24" />
        </div>
        <Card.Title class="mt-4 flex items-center justify-center gap-1.5 text-center">
          <span class="text-2xl font-bold sm:text-3xl">{app.name}</span>

          {#if app.verified}
            <Popover.Root>
              <Popover.Trigger openOnHover openDelay={0} aria-label="Verified app">
                <BadgeCheck class="pointer-events-none text-primary select-none" />
              </Popover.Trigger>
              <Popover.Content>
                <div class="flex items-center gap-2">
                  <BadgeCheck class="size-5 text-primary" />
                  <span class="font-medium">Verified app</span>
                </div>
                <p class="mt-2 text-sm text-muted-foreground">The MC-ID team has verified this app.</p>
              </Popover.Content>
            </Popover.Root>
          {/if}
        </Card.Title>
        <Card.Description class="text-center">
          <span class="sm:text-lg">
            wants to connect to your MC-ID account ({page.data.primaryMcAccount?.username}).
          </span>
        </Card.Description>
      </Card.Header>
      <ScrollArea class="h-120 w-full sm:h-full" type="auto">
        <Card.Content class="flex flex-col gap-2">
          <div class="flex flex-col gap-2.5 rounded-xl border p-4">
            <p class="text-sm text-muted-foreground">This will allow the developer of {app.name} to:</p>
            {#each scopes as { value, consentDescription } (value)}
              <ScopeItem granted={scope.includes(value)} description={consentDescription} />
            {/each}
          </div>

          {#if requestedClaims.length}
            <div class="flex flex-col gap-2.5 rounded-xl border p-4">
              <p class="text-sm text-muted-foreground">This app also explicitly requests these profile fields:</p>
              {#each requestedClaims as claim (claim)}
                <ScopeItem granted description={claim.replaceAll("_", " ")} />
              {/each}
            </div>
          {/if}

          <AppDetails {app}>
            {#snippet notice()}
              <InfoItem icon={ExternalLink}>
                Once you authorize, you will be redirected <strong>outside of MC-ID</strong>.
              </InfoItem>
            {/snippet}
          </AppDetails>

          <div class="flex flex-col gap-2.5 rounded-xl border p-4">
            <p class="text-sm text-muted-foreground">
              Apps can <strong><i>never</i></strong> do the following:
            </p>
            <InfoItem icon={ChevronRight}>
              Make changes to your MC-ID or Microsoft account (e.g., change your email, password, or other settings) or
              log in to your account
            </InfoItem>
            <InfoItem icon={ChevronRight}>
              Make changes to your Minecraft profile (e.g., change your skin or other settings) or log in to your
              account
            </InfoItem>
          </div>
        </Card.Content>
      </ScrollArea>

      <Card.Footer class="flex justify-center gap-2">
        <Button class="flex-1" disabled={!!pending} variant="secondary" onclick={() => decide(false, scope)}>
          {#if pending === "decline"}<Spinner data-icon="inline-start" />{/if}
          Cancel
        </Button>
        <Button class="flex-1" disabled={!!pending} onclick={() => decide(true, scope)}>
          {#if pending === "accept"}<Spinner data-icon="inline-start" />{/if}
          Authorize
        </Button>
      </Card.Footer>
    </Card.Root>
  {/if}
</div>
