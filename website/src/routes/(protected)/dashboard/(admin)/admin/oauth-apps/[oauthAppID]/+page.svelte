<script lang="ts">
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import ConfirmDialog from "$components/confirm-dialog.svelte";
  import { DateTooltip } from "$components/data-table";
  import MinecraftUser from "$components/data-table/minecraft-user.svelte";
  import OauthAppAvatar from "$components/oauth-app-avatar.svelte";
  import * as AlertDialog from "$ui/alert-dialog";
  import { Badge } from "$ui/badge";
  import { Button } from "$ui/button";
  import * as ButtonGroup from "$ui/button-group";
  import * as Card from "$ui/card";
  import * as Collapsible from "$ui/collapsible";
  import * as Empty from "$ui/empty";
  import * as Form from "$ui/form";
  import * as Item from "$ui/item";
  import { ScrollArea } from "$ui/scroll-area";
  import { Separator } from "$ui/separator";
  import { Spinner } from "$ui/spinner";
  import { Switch } from "$ui/switch";
  import BanIcon from "@lucide/svelte/icons/ban";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import SearchXIcon from "@lucide/svelte/icons/search-x";
  import { format } from "date-fns";
  import { untrack } from "svelte";
  import { cubicOut } from "svelte/easing";
  import { slide } from "svelte/transition";
  import { superForm } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { toastEnhance } from "#lib/toast";
  import type { PageProps } from "./$types";
  import { deleteOauthApp } from "./delete-oauth-app.remote";
  import HandleReport from "./handle-report.svelte";
  import { updateOauthAppSchema } from "./schema";

  const { data }: PageProps = $props();
  const { oauthApp } = $derived(data);

  let updateModalOpen = $state(false);

  const updateOauthAppForm = untrack(() =>
    superForm(data.updateOauthAppForm, {
      validators: zodClient(updateOauthAppSchema),
      dataType: "json",
      validationMethod: "onblur",
      invalidateAll: "pessimistic"
    })
  );
  const { form: formData, enhance, tainted, isTainted, submitting } = updateOauthAppForm;

  function reportBadgeVariant(status: string) {
    switch (status) {
      case "under_review":
        return "secondary";
      case "pending":
        return "outline";
      default:
        return "default";
    }
  }

  const controlGroups = [
    {
      title: "Authorization and security",
      controls: [
        {
          name: "disabled",
          label: "Disable app",
          description:
            "Block new authorization and token requests. Existing JWT access tokens can remain valid until they expire."
        },
        {
          name: "skipConsent",
          label: "Skip consent",
          description:
            "Allow this app to access requested scopes without asking the user. Only enable for approved first-party apps."
        },
        {
          name: "enableEndSession",
          label: "Allow provider logout",
          description: "Allow this app to end the user’s MC-ID session through the OpenID Connect logout endpoint."
        }
      ]
    },
    {
      title: "MC-ID labels",
      controls: [
        {
          name: "verified",
          label: "Verified",
          description: "Show that MC-ID has reviewed this app."
        }
      ]
    }
  ] as const;

  const shownElsewhere = [
    "id",
    "name",
    "icon",
    "disabled",
    "createdAt",
    "updatedAt",
    "minecraftAccount",
    "oauthClientReports"
  ];
  const properties = $derived(Object.entries(oauthApp).filter(([key]) => !shownElsewhere.includes(key)));
</script>

<Card.Root class="mx-auto w-full max-w-2xl">
  <Card.Header>
    <Card.Title>OAuth App Details</Card.Title>
  </Card.Header>
  <Card.Content class="flex flex-col gap-4">
    <Item.Root variant="outline">
      <Item.Header>Owner</Item.Header>
      <Item.Content>
        <MinecraftUser minecraftAccount={oauthApp.minecraftAccount} />
      </Item.Content>
    </Item.Root>
    <Item.Root variant="outline">
      <Item.Header class="justify-start">
        {oauthApp.name}
        {#if oauthApp.disabled}
          <Badge variant="destructive">
            <BanIcon />
            Disabled
          </Badge>
        {/if}
      </Item.Header>
      <Item.Media variant="image" class="rounded-none">
        <OauthAppAvatar
          client_id={oauthApp.clientId}
          client_name={oauthApp.name}
          logo_uri={oauthApp.icon}
          class="pointer-events-none size-10" />
      </Item.Media>
      <Item.Content>
        <div class="flex flex-col gap-1 text-sm text-muted-foreground">
          {#if oauthApp.createdAt}
            <p>
              Created <DateTooltip date={oauthApp.createdAt} />
            </p>
          {/if}
          {#if oauthApp.updatedAt}
            <p>
              Updated <DateTooltip date={oauthApp.updatedAt} />
            </p>
          {/if}
        </div>
      </Item.Content>
    </Item.Root>

    <div class="h-72 rounded-md border">
      <ScrollArea class="h-full">
        <dl class="flex flex-col gap-3 p-4 text-sm">
          {#each properties as [key, value] (key)}
            <div>
              <dt class="font-medium">{key}</dt>
              <dd class="break-all text-muted-foreground">
                {typeof value === "string" ? value : JSON.stringify(value)}
              </dd>
            </div>
          {/each}
        </dl>
      </ScrollArea>
    </div>
  </Card.Content>
  <Card.Footer>
    <ButtonGroup.Root>
      <AlertDialog.Root bind:open={updateModalOpen}>
        <AlertDialog.Trigger>
          {#snippet child({ props })}
            <Button {...props}>Update OAuth app</Button>
          {/snippet}
        </AlertDialog.Trigger>
        <AlertDialog.Content class="max-h-17/20 overflow-y-auto">
          <form
            method="POST"
            action="?/updateOauthApp"
            use:enhance={toastEnhance({
              loading: "Updating the OAuth app...",
              success: "OAuth app updated",
              error: "Could not update the OAuth app. Try again.",
              onSuccess: () => (updateModalOpen = false)
            })}
            class="contents">
            <AlertDialog.Header>
              <AlertDialog.Title>Update OAuth app</AlertDialog.Title>
              <AlertDialog.Description>
                Changes apply to <span class="font-semibold">{oauthApp.name}</span> as soon as you save.
              </AlertDialog.Description>
            </AlertDialog.Header>
            {#each controlGroups as group (group.title)}
              <fieldset class="flex flex-col gap-4" disabled={$submitting}>
                <legend class="mb-4">{group.title}</legend>
                {#each group.controls as control (control.name)}
                  <Form.Field form={updateOauthAppForm} name={control.name}>
                    <Form.Control>
                      {#snippet children({ props })}
                        <div class="flex items-center justify-between gap-4">
                          <Form.Label>{control.label}</Form.Label>
                          <Switch {...props} bind:checked={$formData[control.name]} />
                        </div>
                        <Form.Description>{control.description}</Form.Description>
                      {/snippet}
                    </Form.Control>
                    <Form.FieldErrors variant="single" />
                  </Form.Field>
                {/each}
              </fieldset>
            {/each}
            <AlertDialog.Footer>
              <AlertDialog.Cancel type="button">Cancel</AlertDialog.Cancel>
              <Form.Button disabled={!isTainted($tainted) || $submitting}>
                {#if $submitting}<Spinner data-icon="inline-start" />{/if}
                Save changes
              </Form.Button>
            </AlertDialog.Footer>
          </form>
        </AlertDialog.Content>
      </AlertDialog.Root>
      <ConfirmDialog
        title="Delete this OAuth app?"
        description="{oauthApp.name ??
          'The app'} can no longer sign users in, and its reports are deleted too. This cannot be undone."
        confirm="Delete OAuth app"
        action={async () => {
          await deleteOauthApp(oauthApp.clientId);
          await goto(resolve("/(protected)/dashboard/(admin)/admin/oauth-apps"));
        }}
        toasts={{
          loading: "Deleting the OAuth app...",
          success: "OAuth app deleted",
          error: "Could not delete the OAuth app. Try again."
        }}>
        {#snippet trigger(props)}
          <Button {...props} variant="destructive">Delete OAuth app</Button>
        {/snippet}
      </ConfirmDialog>
    </ButtonGroup.Root>
  </Card.Footer>
</Card.Root>

<Card.Root class="mx-auto mt-8 w-full max-w-2xl">
  <Card.Header>
    <Card.Title>Reports</Card.Title>
  </Card.Header>
  <Card.Content class="flex flex-col gap-4">
    {#each oauthApp.oauthClientReports as report (report.id)}
      <Collapsible.Root class="group/data w-full">
        <Collapsible.Trigger>
          {#snippet child({ props })}
            <button
              {...props}
              class="flex w-full items-center justify-between rounded-md border p-4 text-left transition-all duration-150 ease-out group-data-[state=open]/data:rounded-b-none group-data-[state=open]/data:border-b-transparent">
              <span class="flex flex-col">
                <span>
                  Report ID: {report.id}
                </span>
                <span class="capitalize">
                  Reason: <Badge variant="outline">{report.reason.replace("_", " ")}</Badge>
                </span>
                <span class="capitalize">
                  Status: <Badge variant={reportBadgeVariant(report.status)}>{report.status.replace("_", " ")}</Badge>
                </span>
                <span>
                  Created {format(report.createdAt, "PPp")}
                </span>
              </span>
              <ChevronRightIcon
                class="size-5 shrink-0 text-muted-foreground transition-transform duration-150 ease-out group-data-[state=open]/data:rotate-90" />
            </button>
          {/snippet}
        </Collapsible.Trigger>
        <Collapsible.Content forceMount>
          {#snippet child({ props, open })}
            {#if open}
              <div
                {...props}
                class="-mt-px rounded-b-md border border-t-0 px-4 pb-4"
                transition:slide={{ duration: 150, easing: cubicOut, axis: "y" }}>
                <Separator class="mb-4" />
                <div class="flex items-center gap-1">
                  <strong>Reporter:</strong>
                  <MinecraftUser minecraftAccount={report.reporter.minecraftAccounts[0]} />
                </div>
                <div class="flex items-center gap-1">
                  <strong>Description:</strong>
                  {report.description}
                </div>
                <div class="flex items-center gap-1">
                  <strong>Updated:</strong>
                  <DateTooltip date={report.updatedAt} />
                </div>
                {#if report.resolvedAt || report.resolutionNote}
                  <Separator class="my-4" />
                  {#if report.resolvedAt}
                    <div class="flex items-center gap-1">
                      <strong>Resolved:</strong>
                      <DateTooltip date={report.resolvedAt} />
                    </div>
                    <div class="flex items-center gap-1">
                      <strong>Resolved by:</strong>
                      <MinecraftUser minecraftAccount={report.resolvedBy?.minecraftAccounts[0]} />
                    </div>
                  {/if}
                  {#if report.resolutionNote}
                    <div class="flex items-center gap-1">
                      <strong>Resolution note:</strong>
                      {report.resolutionNote}
                    </div>
                  {/if}
                {/if}
                <div class="pt-4">
                  <HandleReport {report} />
                </div>
              </div>
            {/if}
          {/snippet}
        </Collapsible.Content>
      </Collapsible.Root>
    {:else}
      <Empty.Root>
        <Empty.Header>
          <Empty.Media variant="icon">
            <SearchXIcon />
          </Empty.Media>
          <Empty.Title>No reports</Empty.Title>
          <Empty.Description>Nobody has reported this app.</Empty.Description>
        </Empty.Header>
      </Empty.Root>
    {/each}
  </Card.Content>
</Card.Root>
