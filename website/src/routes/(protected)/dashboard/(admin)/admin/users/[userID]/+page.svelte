<script lang="ts">
  import { refreshAll } from "$app/navigation";
  import ConfirmDialog from "$components/confirm-dialog.svelte";
  import { DateTooltip } from "$components/data-table";
  import * as AlertDialog from "$ui/alert-dialog";
  import { Badge } from "$ui/badge";
  import { Button } from "$ui/button";
  import * as ButtonGroup from "$ui/button-group";
  import * as Card from "$ui/card";
  import * as Form from "$ui/form";
  import { Input } from "$ui/input";
  import * as Item from "$ui/item";
  import { Label } from "$ui/label";
  import { Separator } from "$ui/separator";
  import { Spinner } from "$ui/spinner";
  import { Textarea } from "$ui/textarea";
  import BadgeCheckIcon from "@lucide/svelte/icons/badge-check";
  import BadgeXIcon from "@lucide/svelte/icons/badge-x";
  import BanIcon from "@lucide/svelte/icons/ban";
  import UserIcon from "@lucide/svelte/icons/user";
  import { format } from "date-fns";
  import { untrack } from "svelte";
  import { dateProxy, superForm } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { authClient } from "#lib/auth-client";
  import { isAdmin, parseRoles, UserRole } from "#lib/roles";
  import { toastEnhance } from "#lib/toast";
  import { rolesSnippet } from "../snippets.svelte";
  import type { PageProps } from "./$types";
  import { banFormSchema } from "./schema";

  const { data }: PageProps = $props();
  const { userDetails: user } = $derived(data);
  const admin = $derived(isAdmin(user));

  let banModalOpen = $state(false);

  const banForm = untrack(() =>
    superForm(data.banForm, {
      validators: zodClient(banFormSchema),
      dataType: "json",
      validationMethod: "onblur"
    })
  );
  const { form: formData, enhance, submitting } = banForm;
  const expiresAt = dateProxy(banForm, "expiresAt", { format: "datetime-local", empty: "null" });
</script>

<Card.Root class="mx-auto w-full max-w-2xl">
  <Card.Header>
    <Card.Title>User Details</Card.Title>
  </Card.Header>
  <Card.Content>
    <Item.Root variant="outline">
      <Item.Header class="justify-start">
        {user.name}
        {#if user.banned}
          <Badge variant="destructive">
            <BanIcon />
            Banned
          </Badge>
        {/if}
      </Item.Header>
      <Item.Media variant="icon">
        <UserIcon />
      </Item.Media>
      <Item.Content class="gap-2">
        <Item.Title>
          <span>
            {user.email}
          </span>
          <Badge variant="outline">
            {#if user.emailVerified}
              <BadgeCheckIcon class="text-primary" />
              Verified
            {:else}
              <BadgeXIcon class="text-destructive" />
              Unverified
            {/if}
          </Badge>
        </Item.Title>
        <div class="flex flex-col gap-1 text-sm text-muted-foreground">
          {#if user.role}
            <div>
              {@render rolesSnippet({ roles: parseRoles(user.role) })}
            </div>
            <Separator />
          {/if}
          <p>
            Created <DateTooltip date={user.createdAt} />
          </p>
          <p>
            Updated <DateTooltip date={user.updatedAt} />
          </p>
        </div>
        {#if user.banned}
          <Separator />
          <div class="flex flex-col gap-2 text-sm text-muted-foreground">
            {#if user.banReason}
              <Label for="banReason">Ban reason</Label>
              <Textarea id="banReason" readonly value={user.banReason} />
            {/if}
            <p>
              {#if user.banExpires}
                Ban expires <DateTooltip date={user.banExpires} />
              {:else}
                Ban expires: never
              {/if}
            </p>
          </div>
        {/if}
      </Item.Content>
    </Item.Root>
  </Card.Content>
  <Card.Footer>
    <ButtonGroup.Root>
      <ConfirmDialog
        title={admin ? "Remove admin access?" : "Make this user an admin?"}
        description={admin
          ? `${user.name} loses access to the admin pages.`
          : `${user.name} can then manage every user, API key and OAuth app, and can make other users admin.`}
        confirm={admin ? "Remove admin" : "Make admin"}
        destructive={admin}
        action={async () => {
          await authClient.admin.setRole(
            { userId: user.id, role: admin ? UserRole.User : [UserRole.User, UserRole.Admin] },
            { throw: true }
          );
          refreshAll();
        }}
        toasts={{
          loading: "Updating the role...",
          success: admin ? "Admin access removed" : "Admin access granted",
          error: "Could not update the role. Try again."
        }}>
        {#snippet trigger(props)}
          <Button {...props} variant="outline">{admin ? "Remove admin" : "Make admin"}</Button>
        {/snippet}
      </ConfirmDialog>

      {#if user.banned}
        <ConfirmDialog
          title="Unban {user.name}?"
          description="They can log in again right away."
          confirm="Unban user"
          destructive={false}
          action={async () => {
            await authClient.admin.unbanUser({ userId: user.id }, { throw: true });
            refreshAll();
          }}
          toasts={{
            loading: "Unbanning the user...",
            success: "User unbanned",
            error: "Could not unban the user. Try again."
          }}>
          {#snippet trigger(props)}
            <Button {...props} variant="destructive">Unban user</Button>
          {/snippet}
        </ConfirmDialog>
      {:else}
        <AlertDialog.Root bind:open={banModalOpen}>
          <AlertDialog.Trigger>
            {#snippet child({ props })}
              <Button {...props} variant="destructive">Ban user</Button>
            {/snippet}
          </AlertDialog.Trigger>
          <AlertDialog.Content>
            <form
              method="POST"
              action="?/banUser"
              use:enhance={toastEnhance({
                loading: "Banning the user...",
                success: "User banned",
                error: "Could not ban the user. Try again.",
                onSuccess: () => (banModalOpen = false)
              })}
              class="contents">
              <AlertDialog.Header>
                <AlertDialog.Title>Ban {user.name}?</AlertDialog.Title>
                <AlertDialog.Description>
                  They are logged out of MC-ID and cannot log in until the ban ends. Connected apps can no longer renew
                  their access.
                </AlertDialog.Description>
              </AlertDialog.Header>
              <Form.Field form={banForm} name="reason">
                <Form.Control>
                  {#snippet children({ props })}
                    <Form.Label>Reason (optional)</Form.Label>
                    <Textarea {...props} bind:value={$formData.reason} />
                  {/snippet}
                </Form.Control>
                <Form.FieldErrors variant="single" />
              </Form.Field>
              <Form.Field form={banForm} name="expiresAt">
                <Form.Control>
                  {#snippet children({ props })}
                    <Form.Label>Ban ends</Form.Label>
                    <Form.Description>In your local time. Leave empty for a permanent ban.</Form.Description>
                    <Input
                      {...props}
                      type="datetime-local"
                      min={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
                      bind:value={$expiresAt} />
                  {/snippet}
                </Form.Control>
                <Form.FieldErrors variant="single" />
              </Form.Field>

              <AlertDialog.Footer>
                <AlertDialog.Cancel type="button">Cancel</AlertDialog.Cancel>
                <Form.Button variant="destructive" disabled={$submitting}>
                  {#if $submitting}<Spinner data-icon="inline-start" />{/if}
                  {$expiresAt ? "Ban until this date" : "Ban permanently"}
                </Form.Button>
              </AlertDialog.Footer>
            </form>
          </AlertDialog.Content>
        </AlertDialog.Root>
      {/if}
    </ButtonGroup.Root>
  </Card.Footer>
</Card.Root>
