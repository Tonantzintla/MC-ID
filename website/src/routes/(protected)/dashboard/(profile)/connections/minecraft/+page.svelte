<script lang="ts">
  import { refreshAll } from "$app/navigation";
  import { page } from "$app/state";
  import ConfirmDialog from "$components/confirm-dialog.svelte";
  import MinecraftAvatar from "$components/minecraft-avatar.svelte";
  import { Button } from "$ui/button";
  import * as Card from "$ui/card";
  import { CopyButton } from "$ui/extras/copy-button";
  import { Input } from "$ui/input";
  import * as InputOTP from "$ui/input-otp";
  import * as Item from "$ui/item";
  import { Label } from "$ui/label";
  import * as Popover from "$ui/popover";
  import { Spinner } from "$ui/spinner";
  import Crown from "@lucide/svelte/icons/crown";
  import Unlink from "@lucide/svelte/icons/unlink";
  import { REGEXP_ONLY_DIGITS } from "bits-ui";
  import { toast } from "svelte-sonner";
  import { prefersReducedMotion } from "svelte/motion";
  import { fly } from "svelte/transition";
  import { toastAction } from "#lib/toast";
  import { makePrimary, minecraftAccounts, requestCode, unlinkAccount, verifyCode } from "./minecraft.remote";
  import { usernameSchema } from "./schema";

  let username = $state("");
  let code = $state("");
  /** The player a code was requested for. While it is set, the page asks for that code. */
  let uuid = $state<string>();

  const usernameCheck = $derived(usernameSchema.safeParse(username));
  const accounts = minecraftAccounts();

  const flyIn = $derived({ x: prefersReducedMotion.current ? 0 : "100%" });
  const flyOut = $derived({ x: prefersReducedMotion.current ? 0 : "-100%" });

  function backToUsername() {
    uuid = undefined;
    code = "";
  }

  async function submitUsername(event: SubmitEvent) {
    event.preventDefault();
    const request = requestCode(username);
    const requested = await toastAction(request, {
      loading: "Looking up your username...",
      success: "Username found",
      error: "Couldn't request a code. Try again in a few minutes."
    });
    if (requested) uuid = await request;
  }

  async function submitCode(event: SubmitEvent) {
    event.preventDefault();
    if (!uuid) return;
    const request = verifyCode({ uuid, code });
    const linked = await toastAction(request, {
      loading: "Verifying your code...",
      success: "Minecraft account linked",
      error: "Couldn't verify your code. Try again in a few minutes."
    });
    if (!linked) return;

    if (page.url.searchParams.has("client_id")) {
      // Restart the app sign-in that sent the user here; the provider signs a fresh consent URL.
      window.location.assign(`/api/auth/oauth2/authorize${page.url.search}`);
      return;
    }

    if ((await request).transferred) {
      toast.info("This Minecraft account was linked to another MC-ID account. It is now linked to yours.");
    }
    backToUsername();
    username = "";
    await refreshAll();
  }
</script>

<Card.Root class="grid grid-cols-1 grid-rows-1 overflow-clip bg-background">
  {#if !uuid}
    <form class="col-1 row-1 space-y-2" onsubmit={submitUsername} in:fly={flyIn} out:fly={flyOut}>
      <Card.Header>
        <Card.Title>Add Minecraft Account</Card.Title>
        <Card.Description>You will get a code by joining our Minecraft server.</Card.Description>
      </Card.Header>
      <Card.Content class="space-y-2">
        <Label for="mcUsername">Minecraft Username</Label>
        <Input type="text" name="mcUsername" id="mcUsername" aria-describedby="mcUsernameError" bind:value={username} />
        {#if usernameCheck.error && username}
          <p id="mcUsernameError" class="text-sm text-destructive">{usernameCheck.error.issues[0].message}</p>
        {/if}
      </Card.Content>
      <Card.Footer>
        <Button type="submit" disabled={!usernameCheck.success || requestCode.pending > 0}>
          {#if requestCode.pending}<Spinner data-icon="inline-start" />{/if}
          Add Minecraft Account
        </Button>
      </Card.Footer>
    </form>
  {:else}
    <form class="col-1 row-1 space-y-2" onsubmit={submitCode} in:fly={flyIn} out:fly={flyOut}>
      <Card.Header>
        <Card.Title>Enter Code</Card.Title>
        <Card.Description>
          Start Minecraft and connect to
          <CopyButton
            text="auth.mc-id.com"
            variant="ghost"
            size="sm"
            class="inline-flex h-auto flex-row-reverse overflow-visible px-0 text-muted-foreground dark:hover:bg-transparent">
            <div class="rounded-sm bg-accent p-0.5 font-mono">auth.mc-id.com</div>
          </CopyButton>
        </Card.Description>
        <Card.Description>
          The server kicks you with a list of codes. Enter the 6-digit code next to "MC-ID (link account)" below to link
          your Minecraft account. The code expires after 5 minutes. Never enter that code anywhere else.
        </Card.Description>
      </Card.Header>
      <Card.Content>
        <InputOTP.Root
          maxlength={6}
          pattern={REGEXP_ONLY_DIGITS}
          bind:value={code}
          aria-label="Verification code"
          class="my-6 justify-center">
          {#snippet children({ cells })}
            <InputOTP.Group>
              {#each cells.slice(0, 3) as cell, index (index)}
                <InputOTP.Slot class="size-12 text-2xl sm:size-16 sm:text-4xl" {cell} />
              {/each}
            </InputOTP.Group>
            <InputOTP.Separator><span class="opacity-50">-</span></InputOTP.Separator>
            <InputOTP.Group>
              {#each cells.slice(3, 6) as cell, index (index)}
                <InputOTP.Slot class="size-12 text-2xl sm:size-16 sm:text-4xl" {cell} />
              {/each}
            </InputOTP.Group>
          {/snippet}
        </InputOTP.Root>
      </Card.Content>
      <Card.Footer class="flex-wrap gap-2">
        <Button type="submit" disabled={code.length < 6 || verifyCode.pending > 0}>
          {#if verifyCode.pending}<Spinner data-icon="inline-start" />{/if}
          Verify Code
        </Button>
        <Button variant="ghost" disabled={verifyCode.pending > 0} onclick={backToUsername}>
          Change username or get a new code
        </Button>
      </Card.Footer>
    </form>
  {/if}
</Card.Root>

<svelte:boundary>
  {#each await accounts as account (account.id)}
    <Item.Root variant="outline" class="overflow-clip">
      <Item.Media
        class="pointer-events-none relative select-none group-has-data-[slot=item-description]/item:translate-y-0 group-has-data-[slot=item-description]/item:self-center">
        <MinecraftAvatar {account} class="size-16" />
        <img
          src="https://nmsr.nickac.dev/face/{account.uuid}"
          alt=""
          class="absolute -z-10 size-16 opacity-80 blur-2xl" />
      </Item.Media>
      <Item.Content>
        <Item.Title>
          <span class="text-lg leading-snug">{account.username}</span>
        </Item.Title>
        <Item.Description class="flex items-center">
          <CopyButton
            text={account.uuid}
            variant="ghost"
            size="sm"
            class="h-auto flex-row-reverse overflow-visible px-0 text-muted-foreground dark:hover:bg-transparent">
            <div class="rounded-sm bg-popover p-0.5 font-mono">{account.uuid}</div>
          </CopyButton>
        </Item.Description>
      </Item.Content>
      <Item.Actions>
        {#if account.primary}
          <Popover.Root>
            <Popover.Trigger>
              {#snippet child({ props })}
                <Button variant="outline" size="sm" aria-label="About your primary account" {...props}>
                  <Crown class="fill-gold text-gold" />
                </Button>
              {/snippet}
            </Popover.Trigger>
            <Popover.Content>
              <p class="text-sm">
                This is your primary Minecraft account. To unlink it, make another account primary first.
              </p>
            </Popover.Content>
          </Popover.Root>
        {:else}
          <ConfirmDialog
            title="Unlink {account.username}?"
            description="Apps you signed in to with MC-ID will no longer see this Minecraft account. You can link it again later."
            confirm="Unlink"
            action={() => unlinkAccount(account.uuid)}
            toasts={{
              loading: "Unlinking your Minecraft account...",
              success: "Minecraft account unlinked",
              error: "Couldn't unlink your Minecraft account. Try again in a few minutes."
            }}>
            {#snippet trigger(props)}
              <Button variant="outline" size="sm" aria-label="Unlink {account.username}" {...props}>
                <Unlink />
              </Button>
            {/snippet}
          </ConfirmDialog>
          <ConfirmDialog
            title="Make {account.username} your primary account?"
            description="Your MC-ID name changes to {account.username}."
            confirm="Make primary"
            destructive={false}
            action={async () => {
              await makePrimary(account.uuid);
              await refreshAll();
            }}
            toasts={{
              loading: "Changing your primary account...",
              success: "Primary account changed",
              error: "Couldn't change your primary account. Try again in a few minutes."
            }}>
            {#snippet trigger(props)}
              <Button variant="outline" size="sm" aria-label="Make {account.username} primary" {...props}>
                <Crown />
              </Button>
            {/snippet}
          </ConfirmDialog>
        {/if}
      </Item.Actions>
    </Item.Root>
  {/each}

  {#snippet pending()}
    <div class="flex w-full items-center justify-center py-10">
      <Spinner />
    </div>
  {/snippet}
  {#snippet failed(_error, reset)}
    <Card.Root class="bg-background">
      <Card.Header>
        <Card.Title>Couldn't load your Minecraft accounts</Card.Title>
        <Card.Description>Try again. If it keeps failing, come back in a few minutes.</Card.Description>
      </Card.Header>
      <Card.Content>
        <Button onclick={() => accounts.refresh().then(reset)} disabled={accounts.loading} variant="secondary">
          {#if accounts.loading}<Spinner data-icon="inline-start" />{/if}
          Retry
        </Button>
      </Card.Content>
    </Card.Root>
  {/snippet}
</svelte:boundary>
