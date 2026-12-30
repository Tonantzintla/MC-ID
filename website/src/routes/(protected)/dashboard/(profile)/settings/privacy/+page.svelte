<script lang="ts">
  import OauthAppAvatar from "$components/oauth-app-avatar.svelte";
  import AppDetails from "$components/oauth/app-details.svelte";
  import ScopeItem from "$components/oauth/scope-item.svelte";
  import * as AlertDialog from "$ui/alert-dialog";
  import { Button } from "$ui/button";
  import * as Card from "$ui/card";
  import * as Collapsible from "$ui/collapsible";
  import * as Dialog from "$ui/dialog";
  import * as DropdownMenu from "$ui/dropdown-menu";
  import * as Empty from "$ui/empty";
  import * as Item from "$ui/item";
  import { Label } from "$ui/label";
  import * as Select from "$ui/select";
  import { Separator } from "$ui/separator";
  import { Spinner } from "$ui/spinner";
  import { Textarea } from "$ui/textarea";
  import type { LucideIcon } from "@lucide/svelte";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import Ellipsis from "@lucide/svelte/icons/ellipsis";
  import FingerprintPattern from "@lucide/svelte/icons/fingerprint-pattern";
  import SearchAlert from "@lucide/svelte/icons/search-alert";
  import { format, formatDistanceToNowStrict } from "date-fns";
  import { toast } from "svelte-sonner";
  import { cubicOut } from "svelte/easing";
  import { slide } from "svelte/transition";
  import { REPORT_REASONS } from "#lib/constants/report-status";
  import { scopes } from "#lib/scopes";
  import { toastAction } from "#lib/toast";
  import { deleteConsent, getConsentedApps } from "./consented-apps.remote";
  import { submitReport } from "./report.remote";

  type ConsentedApp = Awaited<ReturnType<typeof getConsentedApps>>[number];
  type DialogName = "details" | "report" | "deauthorize";
  type ReportReason = (typeof REPORT_REASONS)[number];

  const reasonLabels: Record<ReportReason, string> = {
    malicious: "Malicious behavior",
    misleading: "Misleading information",
    spam: "Spam or unwanted content",
    privacy_violation: "Privacy violation",
    impersonation: "Impersonation",
    other: "Other"
  };

  // Kept after a dialog closes, so its content does not vanish during the closing animation.
  let selected = $state.raw<ConsentedApp>();
  let dialog = $state<DialogName>();
  let pending = $state(false);
  let reportReason = $state<ReportReason>();
  let reportDescription = $state("");

  function openDialog(name: DialogName, consent: ConsentedApp) {
    selected = consent;
    dialog = name;
    reportReason = undefined;
    reportDescription = "";
  }

  function closeDialog() {
    if (!pending) dialog = undefined;
  }

  async function deauthorize(consentId: string) {
    pending = true;
    const removed = await toastAction(deleteConsent(consentId), {
      loading: "Deauthorizing the app...",
      success: "App deauthorized",
      error: "Could not deauthorize the app. Please try again."
    });
    pending = false;
    if (removed) closeDialog();
  }

  async function report(consentId: string, reason: ReportReason) {
    pending = true;
    const submission = submitReport({ consentId, reason, description: reportDescription });
    const sent = await toastAction(submission, {
      loading: "Sending your report...",
      success: "Report sent",
      error: "Could not send your report. Please try again."
    });
    pending = false;
    if (!sent) return;
    closeDialog();
    if (!(await submission).revoked) {
      toast.warning("This app may still have access to your account. Use Deauthorize to remove it.");
    }
  }
</script>

<Card.Root class="w-full bg-background">
  <Card.Header>
    <Card.Title>Authorized apps</Card.Title>
    <Card.Description>Manage third-party apps that have access to your account information.</Card.Description>
  </Card.Header>

  <Separator />

  <Card.Content>
    <div class="flex flex-col gap-2 px-4 md:px-0">
      <svelte:boundary>
        {@const consents = await getConsentedApps()}
        {#each consents as consent (consent.id)}
          {@const granted = scopes.filter(({ value }) => consent.scopes.includes(value)).length}
          <Item.Root variant="outline" class="flex-col items-start">
            <div class="flex w-full flex-wrap items-center gap-4">
              <Item.Media>
                <OauthAppAvatar
                  client_id={consent.app.clientId}
                  logo_uri={consent.app.icon}
                  client_name={consent.app.name}
                  class="pointer-events-none size-10" />
              </Item.Media>
              <Item.Content>
                <Item.Title>{consent.app.name}</Item.Title>
                <Item.Description>
                  Authorized on {format(consent.createdAt, "Pp")} ({formatDistanceToNowStrict(consent.createdAt, {
                    addSuffix: true
                  })})
                </Item.Description>
              </Item.Content>
              <Item.Actions>
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger>
                    {#snippet child({ props })}
                      <Button {...props} variant="outline" size="icon-sm" aria-label="Options for {consent.app.name}">
                        <Ellipsis />
                      </Button>
                    {/snippet}
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Content>
                    <DropdownMenu.Group>
                      <DropdownMenu.GroupHeading>{consent.app.name}</DropdownMenu.GroupHeading>
                      <DropdownMenu.Separator />
                      <DropdownMenu.Item onclick={() => openDialog("details", consent)}>View details</DropdownMenu.Item>
                      <DropdownMenu.Separator />
                      <DropdownMenu.Item
                        onclick={() => openDialog("report", consent)}
                        class="text-destructive data-highlighted:text-destructive">
                        Report
                      </DropdownMenu.Item>
                      <DropdownMenu.Item
                        onclick={() => openDialog("deauthorize", consent)}
                        class="text-destructive data-highlighted:text-destructive">
                        Deauthorize
                      </DropdownMenu.Item>
                    </DropdownMenu.Group>
                  </DropdownMenu.Content>
                </DropdownMenu.Root>
              </Item.Actions>
            </div>

            <Collapsible.Root class="group/permissions w-full">
              <div class="rounded-xl border">
                <Collapsible.Trigger>
                  {#snippet child({ props })}
                    <button {...props} class="flex w-full items-center justify-between rounded-xl p-4 text-left">
                      <span>
                        Permissions
                        <span class="mt-2 block text-muted-foreground">
                          {granted} permission{granted === 1 ? "" : "s"} granted
                        </span>
                      </span>
                      <ChevronRight
                        class="size-5 text-muted-foreground transition-transform duration-150 ease-out group-data-[state=open]/permissions:rotate-90" />
                    </button>
                  {/snippet}
                </Collapsible.Trigger>
                <Collapsible.Content forceMount>
                  {#snippet child({ props, open })}
                    {#if open}
                      <div
                        {...props}
                        transition:slide={{ duration: 150, easing: cubicOut, axis: "y" }}
                        class="px-0.5 pb-2">
                        {#each scopes as { value, consentDescription } (value)}
                          <ScopeItem granted={consent.scopes.includes(value)} description={consentDescription} />
                        {/each}
                      </div>
                    {/if}
                  {/snippet}
                </Collapsible.Content>
              </div>
            </Collapsible.Root>
          </Item.Root>
        {:else}
          {@render empty({
            title: "No authorized apps yet",
            description: "Apps you sign in to with MC-ID will show up here.",
            Icon: FingerprintPattern
          })}
        {/each}

        {#snippet pending()}
          <Spinner class="mx-auto" />
        {/snippet}

        {#snippet failed()}
          {@render empty({
            title: "Could not load your authorized apps",
            description: "Reload the page to try again.",
            Icon: SearchAlert
          })}
        {/snippet}
      </svelte:boundary>
    </div>
  </Card.Content>
</Card.Root>

{#snippet empty({ title, description, Icon }: { title: string; description: string; Icon: LucideIcon })}
  <Empty.Root>
    <Empty.Header>
      <Empty.Media variant="icon">
        <Icon />
      </Empty.Media>
      <Empty.Title>{title}</Empty.Title>
      <Empty.Description>{description}</Empty.Description>
    </Empty.Header>
  </Empty.Root>
{/snippet}

{#if selected}
  {@const { id, app } = selected}
  <Dialog.Root bind:open={() => dialog === "details", closeDialog}>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Details for {app.name}</Dialog.Title>
        <Dialog.Description>App details and developer policies.</Dialog.Description>
        <div class="flex flex-col gap-4">
          <OauthAppAvatar
            client_id={app.clientId}
            logo_uri={app.icon}
            client_name={app.name}
            class="pointer-events-none mx-auto size-16 sm:size-24" />
          <AppDetails {app} />
        </div>
      </Dialog.Header>
    </Dialog.Content>
  </Dialog.Root>

  <AlertDialog.Root bind:open={() => dialog === "deauthorize", closeDialog}>
    <AlertDialog.Content>
      <AlertDialog.Header>
        <AlertDialog.Title>Deauthorize {app.name}</AlertDialog.Title>
        <AlertDialog.Description>
          The app loses access to your MC-ID account. You can authorize it again later.
        </AlertDialog.Description>
      </AlertDialog.Header>
      <AlertDialog.Footer>
        <AlertDialog.Cancel disabled={pending}>Cancel</AlertDialog.Cancel>
        <Button variant="destructive" onclick={() => deauthorize(id)} disabled={pending}>
          {#if pending}<Spinner data-icon="inline-start" />{/if}
          Deauthorize
        </Button>
      </AlertDialog.Footer>
    </AlertDialog.Content>
  </AlertDialog.Root>

  <Dialog.Root bind:open={() => dialog === "report", closeDialog}>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Report {app.name}</Dialog.Title>
        <Dialog.Description>
          Report an app that misuses your data or pretends to be someone else. This also removes its access to your
          account.
        </Dialog.Description>
      </Dialog.Header>

      <div class="space-y-4 py-4">
        <div class="space-y-2">
          <Label for="report-reason">Reason for report</Label>
          <Select.Root type="single" bind:value={reportReason}>
            <Select.Trigger id="report-reason" class="w-full">
              {reportReason ? reasonLabels[reportReason] : "Select a reason..."}
            </Select.Trigger>
            <Select.Content>
              <Select.Group>
                {#each REPORT_REASONS as reason (reason)}
                  <Select.Item value={reason}>{reasonLabels[reason]}</Select.Item>
                {/each}
              </Select.Group>
            </Select.Content>
          </Select.Root>
        </div>

        <div class="space-y-2">
          <Label for="report-description">Additional details (optional)</Label>
          <Textarea
            id="report-description"
            bind:value={reportDescription}
            maxlength={1000}
            placeholder="Provide any additional context that might help us investigate this report..."
            rows={4} />
        </div>
      </div>

      <Dialog.Footer>
        <Button variant="outline" disabled={pending} onclick={closeDialog}>Cancel</Button>
        <Button
          variant="destructive"
          disabled={!reportReason || pending}
          onclick={() => reportReason && report(id, reportReason)}>
          {#if pending}<Spinner data-icon="inline-start" />{/if}
          Submit report
        </Button>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>
{/if}
