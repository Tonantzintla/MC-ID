<script lang="ts">
  import { resolve } from "$app/paths";
  import { DateTooltip } from "$components/data-table";
  import MinecraftUser from "$components/data-table/minecraft-user.svelte";
  import OauthAppAvatar from "$components/oauth-app-avatar.svelte";
  import * as AlertDialog from "$ui/alert-dialog";
  import * as Avatar from "$ui/avatar";
  import { Badge } from "$ui/badge";
  import { Button } from "$ui/button";
  import * as ButtonGroup from "$ui/button-group";
  import * as Card from "$ui/card";
  import * as Collapsible from "$ui/collapsible";
  import * as Empty from "$ui/empty";
  import * as Form from "$ui/form";
  import * as Item from "$ui/item";
  import { ScrollArea } from "$ui/scroll-area";
  import * as Select from "$ui/select";
  import { Separator } from "$ui/separator";
  import { Spinner } from "$ui/spinner";
  import { Switch } from "$ui/switch";
  import { Textarea } from "$ui/textarea";
  import BanIcon from "@lucide/svelte/icons/ban";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import CircleArrowLeftIcon from "@lucide/svelte/icons/circle-arrow-left";
  import CodeXmlIcon from "@lucide/svelte/icons/code-xml";
  import SearchXIcon from "@lucide/svelte/icons/search-x";
  import { untrack } from "svelte";
  import { toast } from "svelte-sonner";
  import { cubicOut } from "svelte/easing";
  import { slide } from "svelte/transition";
  import { superForm } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { REPORT_STATUSES } from "#lib/shared/enums/reportEnums";
  import type { PageProps } from "./$types";
  import { deleteOauthAppSchema, handleReportSchema, updateOauthAppSchema } from "./schema";

  const { data }: PageProps = $props();
  const { oauthApp } = $derived(data);

  let toastLoading = $state<number | string>();
  let updateModalOpen = $state<boolean>(false);
  let deleteModalOpen = $state<boolean>(false);
  let handleReportModalOpen = $state<boolean>(false);

  const updateOauthAppForm = untrack(() =>
    superForm(data.updateOauthAppForm, {
      validators: zodClient(updateOauthAppSchema),
      dataType: "json",
      timeoutMs: 2000,
      validationMethod: "onblur"
    })
  );

  const deleteOauthAppForm = untrack(() =>
    superForm(data.deleteOauthAppForm, {
      validators: zodClient(deleteOauthAppSchema),
      dataType: "json",
      timeoutMs: 2000,
      validationMethod: "onblur"
    })
  );

  const handleReportForm = untrack(() =>
    superForm(data.handleReportForm, {
      validators: zodClient(handleReportSchema),
      dataType: "json",
      timeoutMs: 2000,
      validationMethod: "onblur"
    })
  );

  const {
    form: updateOauthAppFormData,
    enhance: updateOauthAppEnhance,
    tainted: updateOauthAppTainted,
    isTainted: updateOauthAppIsTainted,
    submitting: updateOauthAppSubmitting,
    timeout: updateOauthAppTimeout
  } = updateOauthAppForm;
  const {
    form: deleteOauthAppFormData,
    enhance: deleteOauthAppEnhance,
    submitting: deleteOauthAppSubmitting,
    timeout: deleteOauthAppTimeout
  } = deleteOauthAppForm;
  const {
    form: handleReportFormData,
    enhance: handleReportEnhance,
    tainted: handleReportTainted,
    isTainted: handleReportIsTainted,
    submitting: handleReportSubmitting,
    timeout: handleReportTimeout
  } = handleReportForm;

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
        },
        {
          name: "dpopBoundAccessTokens",
          label: "Require DPoP proofs",
          description:
            "Bind tokens to the app’s key. Its token requests must send valid DPoP proofs; enable only after the integration supports DPoP."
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
        },

        {
          name: "official",
          label: "Official",
          description: "Identify this as an official MC-ID app."
        },

        {
          name: "trusted",
          label: "Trusted label",
          description:
            "Display the MC-ID trusted label. This does not skip consent or grant additional OAuth permissions."
        }
      ]
    }
  ] as const;

  $effect(() => {
    if ($updateOauthAppTimeout && toastLoading !== undefined) {
      toast.loading("It's taking longer than expected to process your request...", {
        id: toastLoading
      });
    }

    if ($deleteOauthAppTimeout && toastLoading !== undefined) {
      toast.loading("It's taking longer than expected to process your request...", {
        id: toastLoading
      });
    }

    if ($handleReportTimeout && toastLoading !== undefined) {
      toast.loading("It's taking longer than expected to process your request...", {
        id: toastLoading
      });
    }
  });
</script>

{#if oauthApp}
  <Card.Root class="mx-auto w-full max-w-2xl">
    <Card.Header>
      <Card.Title class="flex items-center gap-2">OAuth App Details</Card.Title>
      <Card.Description>Detailed information about the OAuth app.</Card.Description>
    </Card.Header>
    <Card.Content class="flex flex-col gap-4">
      <Item.Root variant="outline">
        <Item.Header class="justify-start">Owner</Item.Header>
        <Item.Media variant="image" class="rounded-none">
          <Avatar.Root class="size-10 rounded-none after:rounded-none after:border-0">
            <Avatar.Image
              src={`https://nmsr.nickac.dev/face/${oauthApp.minecraftAccount?.uuid}`}
              alt={oauthApp.minecraftAccount?.username}
              class="rounded-none" />
            <Avatar.Fallback class="rounded-none">
              {oauthApp.minecraftAccount?.username.slice(0, 2).toUpperCase()}
            </Avatar.Fallback>
          </Avatar.Root>
        </Item.Media>
        <Item.Content class="gap-2">
          <Item.Title class="flex items-center">
            {oauthApp.minecraftAccount?.username}
          </Item.Title>

          {#if oauthApp.minecraftAccount?.createdAt || oauthApp.minecraftAccount?.updatedAt || oauthApp.minecraftAccount?.userId}
            <Item.Description class="flex flex-col flex-wrap gap-1">
              {#if oauthApp.minecraftAccount?.createdAt}
                <p>
                  Created <DateTooltip date={oauthApp.minecraftAccount?.createdAt} />
                </p>
              {/if}
              {#if oauthApp.minecraftAccount?.updatedAt}
                <p>
                  Updated <DateTooltip date={oauthApp.minecraftAccount?.updatedAt} />
                </p>
              {/if}
              {#if oauthApp.minecraftAccount?.userId}
                <Button
                  variant="outline"
                  href={resolve("/(protected)/dashboard/(admin)/admin/users/[userID]", {
                    userID: oauthApp.minecraftAccount?.userId
                  })}>
                  Show User
                </Button>
              {/if}
            </Item.Description>
          {/if}
        </Item.Content>
      </Item.Root>
      <Item.Root variant="outline">
        <Item.Header class="justify-start">
          {oauthApp.name}
          {#if oauthApp.disabled}
            <Badge variant="destructive" class="flex items-center">
              <BanIcon class="size-4" />
              Disabled
            </Badge>
          {/if}
        </Item.Header>
        <Item.Media variant="image" class="rounded-none">
          <OauthAppAvatar
            client_id={oauthApp.clientId}
            client_name={oauthApp.name}
            logo_uri={oauthApp.icon}
            class="pointer-events-none size-10 rounded-none" />
        </Item.Media>
        {#if oauthApp.createdAt || oauthApp.updatedAt}
          <Item.Content class="gap-2">
            <Item.Description class="flex flex-col flex-wrap gap-1">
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
            </Item.Description>
          </Item.Content>
        {/if}
      </Item.Root>

      <!-- Lazily show every property -->
      <div class="h-72 rounded-md border">
        <ScrollArea class="h-full">
          <div class="px-4">
            {#each Object.entries(oauthApp) as [key, value] (key)}
              {#if !["id", "clientId", "name", "icon", "disabled", "createdAt", "updatedAt", "minecraftAccount", "oauthClientReports"].includes(key)}
                <Collapsible.Root class="group/data my-4 w-full">
                  <Collapsible.Trigger>
                    {#snippet child({ props })}
                      <button
                        {...props}
                        class="w-full rounded-md border p-4 text-left transition-all duration-150 ease-out group-data-[state=open]/data:rounded-b-none group-data-[state=open]/data:border-b-transparent">
                        <div class="flex w-full items-center justify-between">
                          {key}
                          <ChevronRightIcon
                            class="inline-block size-5 text-muted-foreground transition-transform duration-150 ease-out group-data-[state=open]/data:rotate-90" />
                        </div>
                      </button>
                    {/snippet}
                  </Collapsible.Trigger>
                  <Collapsible.Content forceMount>
                    {#snippet child({ props, open })}
                      {#if open}
                        <div
                          {...props}
                          class="-mt-px rounded-b-md border border-t-0 p-4"
                          transition:slide={{ duration: 150, easing: cubicOut, axis: "y" }}>
                          {#if Array.isArray(value)}
                            {#each value as item, idx (idx)}
                              <pre>{JSON.stringify(item, null, 2)}</pre>
                            {/each}
                          {:else if typeof value === "object" && value !== null}
                            <pre>{JSON.stringify(value, null, 2)}</pre>
                          {:else}
                            {String(value)}
                          {/if}
                        </div>
                      {/if}
                    {/snippet}
                  </Collapsible.Content>
                </Collapsible.Root>
              {/if}
            {/each}
          </div>
        </ScrollArea>
      </div>
    </Card.Content>
    <Card.Footer class="flex flex-col items-start gap-1">
      <ButtonGroup.Root>
        <AlertDialog.Root bind:open={updateModalOpen}>
          <AlertDialog.Trigger>
            {#snippet child({ props })}
              <Button {...props} variant="default">Update OAuth App</Button>
            {/snippet}
          </AlertDialog.Trigger>
          <AlertDialog.Content class="max-h-17/20 overflow-y-auto">
            <form
              method="POST"
              action="?/updateOauthApp"
              use:updateOauthAppEnhance={{
                onSubmit: async () => {
                  $updateOauthAppFormData.oauthAppID = oauthApp.id;
                  toastLoading = toast.loading("Updating OAuth App...");
                },
                onResult: async () => {
                  setTimeout(() => toast.dismiss(toastLoading), 300);
                },
                onUpdate: async ({ result, form }) => {
                  if (result.type === "success" && form.valid) {
                    toast.success("OAuth App updated successfully!");
                    updateModalOpen = false;
                  } else {
                    toast.error(result.data.error ?? "Failed to update OAuth App. Please check your inputs.");
                  }
                },
                onError: async () => {
                  toast.error("Something went wrong while trying to update the OAuth App.");
                }
              }}
              class="contents">
              <AlertDialog.Header>
                <AlertDialog.Title>Update OAuth App</AlertDialog.Title>
                <AlertDialog.Description>
                  This action will update the OAuth App <span class="font-semibold">{oauthApp.name}</span>.
                </AlertDialog.Description>
              </AlertDialog.Header>
              {#each controlGroups as group (group.title)}
                <fieldset class="flex flex-col gap-4" disabled={$updateOauthAppSubmitting}>
                  <legend class="mb-4">{group.title}</legend>
                  {#each group.controls as control (control.name)}
                    <Form.Field form={updateOauthAppForm} name={control.name}>
                      <Form.Control>
                        {#snippet children({ props })}
                          <div class="flex items-center justify-between gap-4">
                            <Form.Label>{control.label}</Form.Label>
                            <Switch {...props} bind:checked={$updateOauthAppFormData[control.name]} />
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
                <Form.Button disabled={!updateOauthAppIsTainted($updateOauthAppTainted) || $updateOauthAppSubmitting}>
                  {#if $updateOauthAppSubmitting}
                    <Spinner data-icon="inline-start" />
                  {/if}
                  Save changes
                </Form.Button>
              </AlertDialog.Footer>
            </form>
          </AlertDialog.Content>
        </AlertDialog.Root>
        <AlertDialog.Root bind:open={deleteModalOpen}>
          <AlertDialog.Trigger>
            {#snippet child({ props })}
              <Button {...props} variant="destructive">Delete OAuth App</Button>
            {/snippet}
          </AlertDialog.Trigger>
          <AlertDialog.Content>
            <form
              method="POST"
              action="?/deleteOauthApp"
              use:deleteOauthAppEnhance={{
                onSubmit: async () => {
                  $deleteOauthAppFormData.oauthAppID = oauthApp.id;
                  toastLoading = toast.loading("Deleting OAuth App...");
                },
                onResult: async () => {
                  setTimeout(() => toast.dismiss(toastLoading), 300);
                },
                onUpdate: async ({ result, form }) => {
                  if (result.type === "success" && form.valid) {
                    toast.success("OAuth App deleted successfully!");
                    deleteModalOpen = false;
                  } else {
                    toast.error(result.data.error ?? "Failed to delete OAuth App. Please check your inputs.");
                  }
                },
                onError: async () => {
                  toast.error("Something went wrong while trying to delete the OAuth App.");
                }
              }}
              class="contents">
              <AlertDialog.Header>
                <AlertDialog.Title>Are you absolutely sure?</AlertDialog.Title>
                <AlertDialog.Description>
                  This action cannot be undone. This will permanently delete the OAuth App <span class="font-semibold">
                    {oauthApp.name}
                  </span>.
                </AlertDialog.Description>
              </AlertDialog.Header>
              <AlertDialog.Footer>
                <AlertDialog.Cancel type="button">Cancel</AlertDialog.Cancel>
                <AlertDialog.Action disabled={$deleteOauthAppSubmitting}>
                  {#snippet child({ props })}
                    <Form.Button {...props}>
                      {#if !$deleteOauthAppSubmitting}
                        Confirm Delete
                      {:else}
                        <Spinner />
                      {/if}
                    </Form.Button>
                  {/snippet}
                </AlertDialog.Action>
              </AlertDialog.Footer>
            </form>
          </AlertDialog.Content>
        </AlertDialog.Root>
      </ButtonGroup.Root>
    </Card.Footer>
  </Card.Root>

  <Card.Root class="mx-auto mt-8 w-full max-w-2xl">
    <Card.Header>
      <Card.Title>Reports</Card.Title>
      <Card.Description>User made reports against this OAuth App.</Card.Description>
    </Card.Header>
    <Card.Content>
      <div class="h-200 rounded-md border">
        <ScrollArea class="h-full">
          <div class="p-4">
            {#if oauthApp.oauthClientReports.length > 0}
              {#each oauthApp.oauthClientReports as report (report.id)}
                <Collapsible.Root class="group/data my-4 w-full">
                  <Collapsible.Trigger>
                    {#snippet child({ props })}
                      <button
                        {...props}
                        class="w-full rounded-md border px-4 pt-4 text-left transition-all duration-150 ease-out group-data-[state=open]/data:rounded-b-none group-data-[state=open]/data:border-b-transparent">
                        <div class="flex w-full items-center justify-between">
                          <div class="flex flex-col">
                            <span>
                              Report ID: {report.id},
                            </span>
                            <span class="flex items-center">
                              Reporter: {#if report.reporter.minecraftAccounts[0]}
                                <MinecraftUser minecraftAccount={report.reporter.minecraftAccounts[0]} />
                              {:else}
                                Unknown User
                              {/if}
                            </span>
                            <span class="capitalize">
                              Reason: <Badge variant="outline">{report.reason}</Badge>
                            </span>
                            <span class="capitalize">
                              Status: <Badge variant={reportBadgeVariant(report.status)}>{report.status}</Badge>
                            </span>
                            <span>
                              Created <DateTooltip date={report.createdAt} />
                            </span>
                          </div>
                          <ChevronRightIcon
                            class="inline-block size-5 text-muted-foreground transition-transform duration-150 ease-out group-data-[state=open]/data:rotate-90" />
                        </div>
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
                          <div class="py-4">
                            <Separator />
                          </div>
                          <div class="flex items-center gap-1">
                            <strong>Description:</strong>
                            {report.description}
                          </div>
                          {#if report.createdAt}
                            <div class="flex items-center gap-1">
                              <strong>Created:</strong>
                              <DateTooltip date={report.createdAt} />
                            </div>
                          {/if}
                          {#if report.updatedAt}
                            <div class="flex items-center gap-1">
                              <strong>Updated:</strong>
                              <DateTooltip date={report.updatedAt} />
                            </div>
                          {/if}
                          {#if report.resolvedAt || report.resolutionNote || report.resolvedBy}
                            <div class="py-4">
                              <Separator />
                            </div>
                            {#if report.resolvedAt}
                              <div class="flex items-center gap-1">
                                <strong>Resolved:</strong>
                                <DateTooltip date={report.resolvedAt} />
                              </div>
                            {/if}
                            {#if report.resolutionNote}
                              <div class="flex items-center gap-1">
                                <strong>Resolution Note:</strong>
                                {report.resolutionNote}
                              </div>
                            {/if}
                            <div class="flex items-center gap-1">
                              <strong>Resolved By:</strong>
                              {#if report.resolvedBy?.minecraftAccounts[0]}
                                <MinecraftUser minecraftAccount={report.resolvedBy.minecraftAccounts[0]} />
                              {:else}
                                Unknown User
                              {/if}
                            </div>
                          {/if}
                          <AlertDialog.Root bind:open={handleReportModalOpen}>
                            <AlertDialog.Trigger>
                              {#snippet child({ props })}
                                <Button {...props} variant="default">Handle Report</Button>
                              {/snippet}
                            </AlertDialog.Trigger>
                            <AlertDialog.Content>
                              <form
                                method="POST"
                                action="?/handleReport"
                                use:handleReportEnhance={{
                                  onSubmit: async () => {
                                    $handleReportFormData.oauthAppID = oauthApp.clientId;
                                    $handleReportFormData.reportID = report.id;

                                    toastLoading = toast.loading("Handling report...");
                                  },
                                  onResult: async () => {
                                    setTimeout(() => toast.dismiss(toastLoading), 300);
                                  },
                                  onUpdate: async ({ result }) => {
                                    if (result.type === "success") {
                                      toast.success("Report handled successfully!");
                                      handleReportModalOpen = false;
                                    } else {
                                      toast.error(
                                        result.data.error ?? "Failed to update the report. Please check your inputs."
                                      );
                                    }
                                  },
                                  onError: async () => {
                                    toast.error("Something went wrong while trying to handle the report.");
                                  }
                                }}
                                class="contents">
                                <AlertDialog.Header>
                                  <AlertDialog.Title>Handle Report</AlertDialog.Title>
                                  <AlertDialog.Description>
                                    This action will update the report <span class="font-semibold">{report.id}</span>
                                    for
                                    <span class="font-semibold">{oauthApp.name}</span>.
                                  </AlertDialog.Description>
                                </AlertDialog.Header>
                                <Form.Field form={handleReportForm} name="status">
                                  <Form.Control>
                                    {#snippet children({ props })}
                                      <Form.Label for={props.name}>Status</Form.Label>
                                      <Form.Description>Select the new status for this report.</Form.Description>
                                      <Select.Root type="single" bind:value={$handleReportFormData.status}>
                                        <Select.Trigger class="w-45">
                                          <span class="capitalize">
                                            {$handleReportFormData.status.replace("_", " ") || "Select status"}
                                          </span>
                                        </Select.Trigger>
                                        <Select.Content>
                                          {#each REPORT_STATUSES as reportStatus, idx (idx)}
                                            {@const label = reportStatus.replace("_", " ")}
                                            <Select.Item
                                              value={reportStatus}
                                              {label}
                                              disabled={reportStatus === $handleReportFormData.status}>
                                              <span class="capitalize">{label}</span>
                                            </Select.Item>
                                          {/each}
                                        </Select.Content>
                                      </Select.Root>
                                      <Form.FieldErrors variant="single" />
                                    {/snippet}
                                  </Form.Control>
                                </Form.Field>
                                <Form.Field form={handleReportForm} name="resolutionNote">
                                  <Form.Control>
                                    {#snippet children({ props })}
                                      <Form.Label for={props.name}>Resolution Note</Form.Label>
                                      <Form.Description>Provide a resolution note for this report.</Form.Description>
                                      <Textarea {...props} bind:value={$handleReportFormData.resolutionNote} />
                                      <Form.FieldErrors variant="single" />
                                    {/snippet}
                                  </Form.Control>
                                </Form.Field>
                                <AlertDialog.Footer>
                                  <AlertDialog.Cancel type="button">Cancel</AlertDialog.Cancel>
                                  <AlertDialog.Action
                                    disabled={!handleReportIsTainted($handleReportTainted) || $handleReportSubmitting}>
                                    {#snippet child({ props })}
                                      <Form.Button {...props}>
                                        {#if !$handleReportSubmitting}
                                          Confirm Update
                                        {:else}
                                          <Spinner />
                                        {/if}
                                      </Form.Button>
                                    {/snippet}
                                  </AlertDialog.Action>
                                </AlertDialog.Footer>
                              </form>
                            </AlertDialog.Content>
                          </AlertDialog.Root>
                        </div>
                      {/if}
                    {/snippet}
                  </Collapsible.Content>
                </Collapsible.Root>
              {/each}
            {:else}
              <div class="mx-auto flex w-full max-w-2xl rounded-2xl border border-dashed">
                <Empty.Root>
                  <Empty.Header>
                    <Empty.Media variant="icon">
                      <SearchXIcon />
                    </Empty.Media>
                    <Empty.Title>Reports not found</Empty.Title>
                    <Empty.Description>No reports found for this OAuth App.</Empty.Description>
                  </Empty.Header>
                </Empty.Root>
              </div>
            {/if}
          </div>
        </ScrollArea>
      </div>
    </Card.Content>
  </Card.Root>
{:else}
  <div class="mx-auto flex w-full max-w-2xl rounded-2xl border border-dashed">
    <Empty.Root>
      <Empty.Header>
        <Empty.Media variant="icon">
          <CodeXmlIcon />
        </Empty.Media>
        <Empty.Title>OAuth App not found</Empty.Title>
        <Empty.Description>The OAuth App you are looking for does not exist.</Empty.Description>
      </Empty.Header>

      <Button href={resolve("dashboard/admin/oauth-apps")} variant="link" class="text-muted-foreground" size="sm">
        <CircleArrowLeftIcon class="size-4" /> Go back
      </Button>
    </Empty.Root>
  </div>
{/if}
