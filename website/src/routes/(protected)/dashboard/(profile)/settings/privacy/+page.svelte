<script lang="ts">
  import OauthAppAvatar from "$components/oauth-app-avatar.svelte";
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
  import type { OAuthConsent } from "@better-auth/oauth-provider";
  import { tz } from "@date-fns/tz";
  import type { LucideIcon } from "@lucide/svelte";
  import BookText from "@lucide/svelte/icons/book-text";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import CircleX from "@lucide/svelte/icons/circle-x";
  import Ellipsis from "@lucide/svelte/icons/ellipsis";
  import FingerprintPattern from "@lucide/svelte/icons/fingerprint-pattern";
  import Info from "@lucide/svelte/icons/info";
  import Scale from "@lucide/svelte/icons/scale";
  import SearchAlert from "@lucide/svelte/icons/search-alert";
  import { format, formatDistanceToNowStrict } from "date-fns";
  import type { Snippet } from "svelte";
  import { toast } from "svelte-sonner";
  import { cubicOut } from "svelte/easing";
  import { slide } from "svelte/transition";
  import { Scope, scopes } from "#lib/scopes";
  import { reportReasonEnum } from "#lib/shared/db/schema/reports";
  import type { MCIDOAuthClient } from "#lib/types/oauth";
  import { safeExternalUrl } from "#lib/url";
  import { cn } from "#lib/utils";
  import { deleteConsent, getConsentedApps } from "./consented-apps.remote";
  import { submitReport } from "./report.remote";

  type SelectedAppForDeauth = {
    app: MCIDOAuthClient;
    consent: OAuthConsent<Scope[]>;
  } | null;

  type SelectedAppForReport = SelectedAppForDeauth;

  const reportReasons = reportReasonEnum.enumValues;
  type ReportReason = (typeof reportReasons)[number];

  const reasonLabels: Record<ReportReason, string> = {
    malicious: "Malicious behavior",
    misleading: "Misleading information",
    spam: "Spam or unwanted content",
    privacy_violation: "Privacy violation",
    impersonation: "Impersonation",
    other: "Other"
  };

  let selectedAppForInfo: MCIDOAuthClient | null = $state(null);
  let selectedAppForDeauth: SelectedAppForDeauth | null = $state(null);
  let selectedAppForReport: SelectedAppForReport | null = $state(null);
  let deauthorizing = $state<boolean>(false);
  let submittingReport = $state<boolean>(false);
  let reportReason = $state<ReportReason | undefined>(undefined);
  let reportDescription = $state<string>("");

  function closeReport() {
    selectedAppForReport = null;
    reportReason = undefined;
    reportDescription = "";
  }

  async function deauthorize() {
    if (!selectedAppForDeauth || deauthorizing) return;
    deauthorizing = true;
    const toastId = toast.loading("Deauthorizing application...");
    try {
      await deleteConsent(selectedAppForDeauth.consent.id);
      selectedAppForDeauth = null;
      toast.success("Application deauthorized successfully!", { id: toastId });
    } catch {
      toast.error("Failed to deauthorize application", { id: toastId });
    } finally {
      deauthorizing = false;
    }
  }

  async function report() {
    if (!reportReason || !selectedAppForReport || submittingReport) return;
    submittingReport = true;
    const toastId = toast.loading("Submitting report...");
    try {
      await submitReport({
        clientId: selectedAppForReport.app.client_id,
        reason: reportReason,
        description: reportDescription || undefined,
        consentId: selectedAppForReport.consent.id
      });
      closeReport();
      toast.success("Report submitted successfully. Thank you for helping keep MC-ID safe!", { id: toastId });
    } catch {
      toast.error("Failed to submit report", { id: toastId });
    } finally {
      submittingReport = false;
    }
  }
</script>

<!-- All links below are validated external HTTP(S) application URLs, not SvelteKit routes. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->

<Card.Root class="w-full bg-background">
  <Card.Header>
    <Card.Title>Authorized Applications</Card.Title>
    <Card.Description>Manage third-party applications that have access to your account information.</Card.Description>
  </Card.Header>

  <Separator />

  <Card.Content>
    <div class="relative mx-auto flex h-1/2 flex-col justify-center space-y-4 self-center px-4 md:px-0">
      <div class="space-y-2">
        <div class="space-y-2">
          <svelte:boundary>
            {@const authorizations = await getConsentedApps()}
            {#if authorizations.length === 0}
              {@render empty({
                title: "No Consented Apps Yet",
                description: "You haven't consented to any applications yet. Manage your authorized applications here.",
                Icon: FingerprintPattern
              })}
            {:else}
              {#each authorizations as authorization (authorization.consent.id)}
                <Item.Root variant="outline" class="flex-col items-start">
                  <div class="flex w-full flex-wrap items-center gap-4">
                    <Item.Media>
                      <OauthAppAvatar
                        client_id={authorization.publicApp.client_id}
                        logo_uri={authorization.publicApp.logo_uri}
                        client_name={authorization.publicApp.client_name}
                        class="pointer-events-none size-10 rounded-none" />
                    </Item.Media>
                    <Item.Content>
                      <Item.Title>{authorization.publicApp.client_name}</Item.Title>
                      <Item.Description>
                        Authorized on {format(new Date(authorization.consent.createdAt), "Pp", {
                          in: tz(Intl.DateTimeFormat().resolvedOptions().timeZone)
                        })} ({formatDistanceToNowStrict(new Date(authorization.consent.createdAt), {
                          addSuffix: true,
                          in: tz(Intl.DateTimeFormat().resolvedOptions().timeZone)
                        })})
                      </Item.Description>
                    </Item.Content>
                    <Item.Actions>
                      <DropdownMenu.Root>
                        <DropdownMenu.Trigger>
                          {#snippet child({ props })}
                            <Button {...props} variant="outline" size="icon-sm" aria-label="More Options">
                              <Ellipsis />
                            </Button>
                          {/snippet}
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Content>
                          <DropdownMenu.Group>
                            <DropdownMenu.GroupHeading>{authorization.publicApp.client_name}</DropdownMenu.GroupHeading>
                            <DropdownMenu.Separator />
                            <DropdownMenu.Item onclick={() => (selectedAppForInfo = authorization.publicApp)}>
                              View Details
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator />
                            <DropdownMenu.Item
                              onclick={() => {
                                selectedAppForReport = {
                                  app: authorization.publicApp,
                                  consent: authorization.consent as OAuthConsent<Scope[]>
                                };
                              }}
                              class="text-destructive data-highlighted:text-destructive">
                              Report
                            </DropdownMenu.Item>
                            <DropdownMenu.Item
                              onclick={() =>
                                (selectedAppForDeauth = {
                                  app: authorization.publicApp,
                                  consent: authorization.consent as OAuthConsent<Scope[]>
                                })}
                              class="text-destructive data-highlighted:text-destructive">
                              Deauthorize
                            </DropdownMenu.Item>
                          </DropdownMenu.Group>
                        </DropdownMenu.Content>
                      </DropdownMenu.Root>
                    </Item.Actions>
                  </div>

                  <Collapsible.Root class="group/permissions w-full">
                    <Collapsible.Trigger>
                      {#snippet child({ props })}
                        <button {...props} class="w-full rounded-xl border p-4">
                          <div class="flex w-full items-center justify-between">
                            Permissions
                            <ChevronRight
                              class="inline-block size-5 text-muted-foreground transition-transform duration-150 ease-out group-data-[state=open]/permissions:rotate-90" />
                          </div>
                          <Collapsible.Content forceMount>
                            {#snippet child({ props, open })}
                              {#if open}
                                <div
                                  {...props}
                                  transition:slide={{ duration: 150, easing: cubicOut, axis: "y" }}
                                  class="mt-2">
                                  {#each scopes as scope (scope.value)}
                                    {@render scopeItem({
                                      canAccess: authorization.consent.scopes.includes(scope.value),
                                      description: scope.consentDescription
                                    })}
                                  {/each}
                                </div>
                              {:else}
                                <div class="mt-2 text-left text-sm text-muted-foreground">
                                  {authorization.consent.scopes.filter((scope) => scopes.find((s) => s.value === scope))
                                    .length} permission{authorization.consent.scopes.filter((scope) =>
                                    scopes.find((s) => s.value === scope)
                                  ).length !== 1
                                    ? "s"
                                    : ""} granted
                                </div>
                              {/if}
                            {/snippet}
                          </Collapsible.Content>
                        </button>
                      {/snippet}
                    </Collapsible.Trigger>
                  </Collapsible.Root>
                </Item.Root>
              {/each}
            {/if}

            {#snippet pending()}
              <Spinner class="mx-auto" />
            {/snippet}

            {#snippet failed()}
              {@render empty({
                title: "Failed to load Authorized Applications",
                description: "There was an error loading your authorized applications. Please try again later.",
                Icon: SearchAlert
              })}
            {/snippet}
          </svelte:boundary>
        </div>
      </div>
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

{#snippet scopeItem({ canAccess, description }: { canAccess: boolean; description: string })}
  <Item.Root variant="default" size="sm" class={cn("px-0 py-1", { "opacity-50": !canAccess })}>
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

{#snippet additionalItem(IconComponent: LucideIcon, children: Snippet)}
  <Item.Root variant="default" size="sm" class="py-2 opacity-50">
    <Item.Media>
      <IconComponent class="size-5" />
    </Item.Media>
    <Item.Content>
      <Item.Title>{@render children()}</Item.Title>
    </Item.Content>
  </Item.Root>
{/snippet}

<Dialog.Root
  open={selectedAppForInfo !== null}
  onOpenChange={(open) => {
    if (!open) selectedAppForInfo = null;
  }}>
  <Dialog.Content>
    {#if selectedAppForInfo}
      <Dialog.Header>
        <Dialog.Title>Details for {selectedAppForInfo.client_name}</Dialog.Title>
        <Dialog.Description>Application details and developer policies.</Dialog.Description>
        <div class="flex flex-col gap-4">
          <OauthAppAvatar
            client_id={selectedAppForInfo.client_id}
            logo_uri={selectedAppForInfo.logo_uri}
            client_name={selectedAppForInfo.client_name}
            class="pointer-events-none mx-auto size-16 rounded-none sm:size-24" />

          {#if selectedAppForInfo.description || safeExternalUrl(selectedAppForInfo.client_uri)}
            <div class="rounded-lg border">
              <Item.Group>
                {#if selectedAppForInfo.description}
                  {#snippet description()}<p>{selectedAppForInfo?.description}</p>{/snippet}
                  {@render additionalItem(BookText, description)}
                {/if}
                {#if safeExternalUrl(selectedAppForInfo.client_uri)}
                  {#snippet information()}
                    <p>
                      For more information about this app, please visit:
                      <a
                        href={safeExternalUrl(selectedAppForInfo?.client_uri)}
                        class="underline"
                        target="_blank"
                        rel="noopener noreferrer">
                        {selectedAppForInfo?.client_uri}
                      </a>
                    </p>
                  {/snippet}
                  {@render additionalItem(Info, information)}
                {/if}
              </Item.Group>
            </div>
          {/if}

          {#if selectedAppForInfo}
            {#snippet policies()}
              <p>
                The developer of {selectedAppForInfo?.client_name}{selectedAppForInfo?.client_name?.endsWith("s")
                  ? "'"
                  : "'s"}
                {#if safeExternalUrl(selectedAppForInfo?.policy_uri)}
                  <a
                    href={safeExternalUrl(selectedAppForInfo?.policy_uri)}
                    class="underline"
                    target="_blank"
                    rel="noopener noreferrer">
                    privacy policy
                  </a>
                {:else}privacy policy{/if}
                and
                {#if safeExternalUrl(selectedAppForInfo?.tos_uri)}
                  <a
                    href={safeExternalUrl(selectedAppForInfo?.tos_uri)}
                    class="underline"
                    target="_blank"
                    rel="noopener noreferrer">
                    terms of service
                  </a>
                {:else}terms of service{/if}
                apply to this application.
              </p>
            {/snippet}
            <div class="rounded-lg border">
              <Item.Group>
                {@render additionalItem(Scale, policies)}
              </Item.Group>
            </div>
          {/if}
        </div>
      </Dialog.Header>
    {:else}
      {@render empty({
        title: "No Application Selected",
        description: "Please select an application to view its details.",
        Icon: SearchAlert
      })}
    {/if}
  </Dialog.Content>
</Dialog.Root>

<AlertDialog.Root
  open={selectedAppForDeauth !== null}
  onOpenChange={(open) => {
    if (!open && !deauthorizing) selectedAppForDeauth = null;
  }}>
  <AlertDialog.Content>
    {#if selectedAppForDeauth}
      <AlertDialog.Header>
        <AlertDialog.Title>Deauthorize Application</AlertDialog.Title>
        <AlertDialog.Description>
          This action will remove the link between your MC-ID account and {selectedAppForDeauth.app.client_name}
        </AlertDialog.Description>
      </AlertDialog.Header>
      <AlertDialog.Footer>
        <AlertDialog.Cancel disabled={deauthorizing}>Cancel</AlertDialog.Cancel>
        <Button variant="destructive" onclick={deauthorize} disabled={deauthorizing}>
          {#if deauthorizing}<Spinner data-icon="inline-start" />{/if}
          Deauthorize
        </Button>
      </AlertDialog.Footer>
    {:else}
      {@render empty({
        title: "No Application Selected",
        description: "Please select an application to deauthorize.",
        Icon: SearchAlert
      })}
    {/if}
  </AlertDialog.Content>
</AlertDialog.Root>

<Dialog.Root
  open={selectedAppForReport !== null}
  onOpenChange={(open) => {
    if (!open && !submittingReport) closeReport();
  }}>
  <Dialog.Content>
    {#if selectedAppForReport}
      <Dialog.Header>
        <Dialog.Title class="flex items-center">
          Report {selectedAppForReport.app.client_name}
        </Dialog.Title>
        <Dialog.Description>
          Help us keep MC-ID safe by reporting applications that violate our policies.
        </Dialog.Description>
        <Dialog.Description>Reporting an application will also revoke its access to your account.</Dialog.Description>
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
                {#each reportReasons as reason (reason)}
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
            placeholder="Provide any additional context that might help us investigate this report..."
            rows={4} />
        </div>
      </div>

      <Dialog.Footer>
        <Button variant="outline" disabled={submittingReport} onclick={closeReport}>Cancel</Button>
        <Button variant="destructive" disabled={!reportReason || submittingReport} onclick={report}>
          {#if submittingReport}
            <Spinner />
          {:else}
            Submit Report
          {/if}
        </Button>
      </Dialog.Footer>
    {:else}
      {@render empty({
        title: "No Application Selected",
        description: "Please select an application to report.",
        Icon: SearchAlert
      })}
    {/if}
  </Dialog.Content>
</Dialog.Root>
