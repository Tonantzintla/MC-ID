<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import OauthAppAvatar from "$components/oauth-app-avatar.svelte";
  import type { LucideIcon } from "@lucide/svelte";
  import BadgeCheck from "@lucide/svelte/icons/badge-check";
  import BookText from "@lucide/svelte/icons/book-text";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import CircleX from "@lucide/svelte/icons/circle-x";
  import Ellipsis from "@lucide/svelte/icons/ellipsis";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import Info from "@lucide/svelte/icons/info";
  import Scale from "@lucide/svelte/icons/scale";
  import type { User } from "better-auth";
  import { getContext, type Snippet } from "svelte";
  import { toast } from "svelte-sonner";
  import * as Avatar from "#lib/components/ui/avatar";
  import { Button } from "#lib/components/ui/button";
  import * as Card from "#lib/components/ui/card";
  import * as Empty from "#lib/components/ui/empty";
  import * as Item from "#lib/components/ui/item";
  import * as Popover from "#lib/components/ui/popover";
  import { ScrollArea } from "#lib/components/ui/scroll-area";
  import { Spinner } from "#lib/components/ui/spinner";
  import { IsHover } from "#lib/hooks/is-hover.svelte.js";
  import { scopes } from "#lib/scopes";
  import type { PrimaryMcAccount } from "#lib/types/global";
  import { safeExternalUrl } from "#lib/url";
  import { cn } from "#lib/utils";
  import type { PageServerData } from "./$types";
  import { consent } from "./consent.remote";

  const { data }: { data: PageServerData } = $props();
  const { oauthClient, scope: requestedScopes, oauthQuery } = $derived(data);
  const user = $derived<User>(page.data?.user);
  const primaryMcAccount = $derived<PrimaryMcAccount>(page.data?.primaryMcAccount);
  const isHover = getContext<IsHover>("isHover");

  const dataEmpty = $derived(!oauthClient || !requestedScopes);

  let declinePending = $state(false);
  let acceptPending = $state(false);
  let showPopover = $state(false);
</script>

<div class="@container mx-auto flex max-w-xl flex-col justify-start gap-8 self-center px-2 py-6 md:px-0">
  {#if dataEmpty || data.error}
    <div class="flex h-full flex-1 flex-col rounded-2xl bg-linear-to-b from-muted/50 from-30% to-background">
      <Empty.Root class="h-full">
        <Empty.Header>
          <Empty.Media variant="icon">
            <CircleX />
          </Empty.Media>
          {#if data.error}
            <Empty.Title>{data.error}</Empty.Title>
            {#if data.error_description}
              <Empty.Description>{data.error_description}</Empty.Description>
            {/if}
          {:else if dataEmpty}
            <Empty.Title>No Authorization Request</Empty.Title>
            <Empty.Description>
              There is no pending authorization request. If you were redirected here by an application, please try
              again.
            </Empty.Description>
          {/if}
        </Empty.Header>
        {#if dataEmpty}
          <Empty.Content>
            <Button href={resolve("dashboard")} variant="secondary">Go to Dashboard</Button>
          </Empty.Content>
        {/if}
      </Empty.Root>
    </div>
  {:else}
    <Card.Root>
      <Card.Header>
        <div class="pointer-events-none flex flex-nowrap items-center justify-center gap-4 select-none">
          <OauthAppAvatar
            client_id={oauthClient?.client_id || ""}
            client_name={oauthClient?.client_name}
            logo_uri={oauthClient?.logo_uri}
            class="pointer-events-none size-16 rounded-none sm:size-24" />

          <div class="flex size-12 items-center justify-center sm:size-24">
            <Ellipsis class="opacity-30" />
          </div>

          <Avatar.Root class="pointer-events-none size-16 rounded-none after:rounded-none after:border-0 sm:size-24">
            <Avatar.Image
              src={`https://nmsr.nickac.dev/face/${primaryMcAccount.uuid}`}
              alt={user.name}
              class="rounded-none" />
            <Avatar.Fallback class="rounded-none">{user.name.slice(0, 2).toUpperCase()}</Avatar.Fallback>
          </Avatar.Root>
        </div>
        <Card.Title class="mt-4 flex items-center justify-center gap-1.5 text-center">
          <span class="text-2xl font-bold sm:text-3xl">{oauthClient?.client_name}</span>

          {#if oauthClient?.verified}
            <Popover.Root bind:open={showPopover}>
              <Popover.Trigger
                onpointerenter={() => {
                  if (!isHover.current) return;
                  showPopover = true;
                }}>
                <BadgeCheck class="pointer-events-none text-primary select-none" />
              </Popover.Trigger>
              <Popover.Content>
                <div class="flex items-center gap-2">
                  <BadgeCheck class="size-5 text-primary" />
                  <span class="font-medium">Verified App</span>
                </div>
                <p class="mt-2 text-sm text-muted-foreground">This application has been verified by the MC-ID team.</p>
              </Popover.Content>
            </Popover.Root>
          {/if}
        </Card.Title>
        <Card.Description class="text-center">
          <span class="sm:text-lg">wants to connect to your MC-ID account.</span>
        </Card.Description>
      </Card.Header>
      <ScrollArea class="h-120 w-full sm:h-full" type="auto">
        <Card.Content class="flex flex-col gap-2">
          <div class="rounded-xl border p-4">
            <Item.Group>
              <p class="text-sm text-muted-foreground">
                This will allow the developer of {oauthClient?.client_name} to:
              </p>
              {#each scopes as scope (scope.value)}
                {@render scopeItem({
                  canAccess: requestedScopes!.includes(scope.value),
                  description: scope.consentDescription
                })}
              {/each}
            </Item.Group>
          </div>

          {#if data.requestedClaims?.length}
            <div class="rounded-xl border p-4">
              <Item.Group>
                <p class="text-sm text-muted-foreground">This app also explicitly requests these profile fields:</p>
                {#each data.requestedClaims as claim (claim)}
                  {@render scopeItem({ canAccess: true, description: claim.replaceAll("_", " ") })}
                {/each}
              </Item.Group>
            </div>
          {/if}

          {#if oauthClient?.description || safeExternalUrl(oauthClient?.client_uri)}
            <div class="rounded-xl border p-4">
              {#if oauthClient?.description}
                {@render additionalItem({
                  IconComponent: BookText,
                  description: oauthClient?.description as string
                })}
              {/if}
              {#if safeExternalUrl(oauthClient?.client_uri)}
                {#snippet information()}
                  For more information about this app, please visit:
                  <!-- Application links are validated external HTTP(S) URLs, not SvelteKit routes. -->
                  <!-- eslint-disable svelte/no-navigation-without-resolve -->
                  <a
                    href={safeExternalUrl(oauthClient?.client_uri)}
                    class="underline"
                    target="_blank"
                    rel="noopener noreferrer">
                    {oauthClient?.client_uri}
                  </a>
                  <!-- eslint-enable svelte/no-navigation-without-resolve -->
                {/snippet}
                {@render additionalItem({ IconComponent: Info, description: information })}
              {/if}
            </div>
          {/if}

          <div class="rounded-xl border p-4">
            {#snippet redirectNotice()}Once you authorize, you will be redirected <strong>
                outside of MC-ID
              </strong>.{/snippet}
            {@render additionalItem({ IconComponent: ExternalLink, description: redirectNotice })}
            {#snippet policies()}
              The developer of {oauthClient?.client_name}{oauthClient?.client_name?.endsWith("s") ? "'" : "'s"}
              <!-- Application links are validated external HTTP(S) URLs, not SvelteKit routes. -->
              <!-- eslint-disable svelte/no-navigation-without-resolve -->
              {#if safeExternalUrl(oauthClient?.policy_uri)}
                <a
                  href={safeExternalUrl(oauthClient?.policy_uri)}
                  class="underline"
                  target="_blank"
                  rel="noopener noreferrer">
                  privacy policy
                </a>
              {:else}privacy policy{/if}
              and
              {#if safeExternalUrl(oauthClient?.tos_uri)}
                <a
                  href={safeExternalUrl(oauthClient?.tos_uri)}
                  class="underline"
                  target="_blank"
                  rel="noopener noreferrer">
                  terms of service
                </a>
              {:else}terms of service{/if}
              <!-- eslint-enable svelte/no-navigation-without-resolve -->
              apply to this application.
            {/snippet}
            {@render additionalItem({ IconComponent: Scale, description: policies })}
          </div>

          <div class="rounded-xl border p-4">
            <Item.Group>
              <p class="text-sm text-muted-foreground">
                Apps can <strong><i>never</i></strong> do the following:
              </p>
              {@render additionalItem({
                IconComponent: ChevronRight,
                description:
                  "Make changes to your MC-ID or Microsoft account (e.g., change your email, password, or other settings) or log into your account"
              })}
              {@render additionalItem({
                IconComponent: ChevronRight,
                description:
                  "Make changes to your Minecraft profile (e.g., change your skin or other settings) or log into your account"
              })}
            </Item.Group>
          </div>
        </Card.Content>
      </ScrollArea>

      <Card.Footer class="flex justify-center gap-2">
        <Button
          class="flex-1"
          disabled={acceptPending || declinePending}
          variant="secondary"
          onclick={async () => {
            declinePending = true;
            const result = await consent({
              accept: false,
              scopes: requestedScopes,
              oauth_query: oauthQuery || ""
            })
              .finally(() => {
                declinePending = false;
              })
              .catch((err) => {
                console.error("Error during authorization decline:", err);
                toast.error(err instanceof Error ? err.message : "Unable to process authorization. Please try again.");
              });

            if (result && result.status === 307) {
              window.location.href = result.redirect;
            }
          }}>
          Cancel
          {#if declinePending}
            <Spinner data-icon="inline-end" />
          {/if}
        </Button>
        <Button
          class="flex-1"
          disabled={acceptPending || declinePending}
          onclick={async () => {
            acceptPending = true;
            const result = await consent({
              accept: true,
              scopes: requestedScopes,
              oauth_query: oauthQuery || ""
            })
              .finally(() => {
                acceptPending = false;
              })
              .catch((err) => {
                console.error("Error during authorization consent:", err);
                toast.error(err instanceof Error ? err.message : "Unable to process authorization. Please try again.");
              });
            if (result && result.status === 307) {
              window.location.href = result.redirect;
            }
          }}>
          Authorize
          {#if acceptPending}
            <Spinner data-icon="inline-end" />
          {/if}
        </Button>
      </Card.Footer>
    </Card.Root>
  {/if}
</div>

{#snippet scopeItem({ canAccess, description }: { canAccess: boolean; description: string })}
  <Item.Root variant="default" size="sm" class={cn("py-2", { "opacity-50": !canAccess })}>
    <Item.Media>
      {#if canAccess}
        <CircleCheck class="size-5 text-primary" />
      {:else}
        <CircleX class="size-5" />
      {/if}
    </Item.Media>
    <Item.Content>
      <Item.Title>{description}</Item.Title>
    </Item.Content>
  </Item.Root>
{/snippet}

{#snippet additionalItem({ IconComponent, description }: { IconComponent: LucideIcon; description: string | Snippet })}
  <Item.Root variant="default" size="sm" class="py-2 opacity-50">
    <Item.Media>
      <IconComponent class="size-5" />
    </Item.Media>
    <Item.Content>
      <Item.Title>
        <p>
          {#if typeof description === "string"}{description}{:else}{@render description()}{/if}
        </p>
      </Item.Title>
    </Item.Content>
  </Item.Root>
{/snippet}
