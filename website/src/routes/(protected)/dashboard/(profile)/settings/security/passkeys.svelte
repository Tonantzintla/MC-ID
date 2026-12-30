<script lang="ts">
  import ConfirmDialog from "$components/confirm-dialog.svelte";
  import { Button } from "$ui/button";
  import { Input } from "$ui/input";
  import * as InputGroup from "$ui/input-group";
  import { Label } from "$ui/label";
  import { Skeleton } from "$ui/skeleton";
  import CircleMinus from "@lucide/svelte/icons/circle-minus";
  import Key from "@lucide/svelte/icons/key";
  import { error } from "@sveltejs/kit";
  import { slide } from "svelte/transition";
  import { authClient } from "#lib/auth-client";
  import { toastAction } from "#lib/toast";
  import { deletePasskey, getPasskeys, updatePasskey } from "./passkeys.remote";

  let newPasskeyName = $state("");
  let saving = $state(false);

  async function renamePasskey(id: string, input: HTMLInputElement, oldName: string) {
    saving = true;
    const renamed = await toastAction(updatePasskey({ id, name: input.value.trim() || "Unnamed Passkey" }), {
      loading: "Renaming passkey...",
      success: "Passkey renamed",
      error: "Could not rename the passkey. Please try again."
    });
    if (!renamed) input.value = oldName;
    saving = false;
  }

  async function createPasskey() {
    const { error: failure } = await authClient.passkey.addPasskey({ name: newPasskeyName.trim() });
    // Better Auth refuses new passkeys a day after the last login. toastAction shows the text of a 4xx.
    if (failure && "code" in failure && failure.code === "SESSION_NOT_FRESH") {
      error(403, "For security, log out and in again, then add the passkey.");
    }
    if (failure) throw new Error(failure.message);
    newPasskeyName = "";
    await getPasskeys().refresh();
  }

  async function addPasskey() {
    saving = true;
    await toastAction(createPasskey(), {
      loading: "Adding passkey...",
      success: "Passkey added",
      error: "Could not add the passkey. Please try again."
    });
    saving = false;
  }
</script>

<div class="flex flex-col gap-2 px-4 md:px-0">
  <h2 class="text-sm leading-none font-medium">Passkeys</h2>
  <p class="text-sm text-muted-foreground">
    Passkeys are a secure and convenient way to log in without passwords. They use cryptographic keys stored on your
    device, making them resistant to phishing and other attacks.
  </p>

  <div class="flex flex-col gap-2">
    <svelte:boundary>
      {#each await getPasskeys() as passkey (passkey.id)}
        <div transition:slide={{ axis: "y", duration: 300 }}>
          <InputGroup.Root>
            <InputGroup.Input
              value={passkey.name ?? ""}
              aria-label="Passkey name"
              disabled={saving}
              onchange={(event) => renamePasskey(passkey.id, event.currentTarget, passkey.name ?? "")} />
            <InputGroup.Addon><Key /></InputGroup.Addon>
            <InputGroup.Addon align="inline-end">
              <ConfirmDialog
                title={`Delete ${passkey.name || "this passkey"}?`}
                description="You can no longer log in to MC-ID with this passkey."
                confirm="Delete passkey"
                action={() => deletePasskey(passkey.id)}
                toasts={{
                  loading: "Deleting passkey...",
                  success: "Passkey deleted",
                  error: "Could not delete the passkey. Please try again."
                }}>
                {#snippet trigger(props)}
                  <InputGroup.Button {...props} disabled={saving} size="icon-sm" aria-label="Delete passkey">
                    <CircleMinus />
                  </InputGroup.Button>
                {/snippet}
              </ConfirmDialog>
            </InputGroup.Addon>
          </InputGroup.Root>
        </div>
      {:else}
        <p class="text-sm text-muted-foreground">You have no passkeys yet.</p>
      {/each}

      {#snippet pending()}
        <Skeleton class="h-9 w-full" />
      {/snippet}
      {#snippet failed()}
        <p class="text-destructive">Failed to load passkeys. Please try again later.</p>
      {/snippet}
    </svelte:boundary>
  </div>

  <Label for="new-passkey-name">New passkey name</Label>
  <div class="flex items-center gap-2">
    <Input bind:value={newPasskeyName} disabled={saving} id="new-passkey-name" class="w-full" />
    <Button disabled={saving || !newPasskeyName.trim()} onclick={addPasskey}>Add Passkey</Button>
  </div>
</div>
