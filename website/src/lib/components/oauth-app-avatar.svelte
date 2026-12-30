<script lang="ts">
  import * as Avatar from "$ui/avatar";
  import type { OAuthClient } from "@better-auth/oauth-provider";
  import type { AvatarRootProps } from "bits-ui";
  import { createBotttsNeutralAvatar } from "#lib/avatar";
  import { cn } from "#lib/utils";

  type Props = {
    client_id: OAuthClient["client_id"];
    client_name?: OAuthClient["client_name"] | null;
    logo_uri?: OAuthClient["logo_uri"] | null;
    class?: string;
  };

  /** The app's logo, or a generated image. Decorative: always place it next to the visible app name. */
  const { client_id, client_name, logo_uri, class: classList }: Props = $props();

  const preMadeAvatar = $derived(createBotttsNeutralAvatar(client_id).toDataUri());
  const avatar = $derived(logo_uri ? `/api/internal/image-proxy?url=${encodeURIComponent(logo_uri)}` : preMadeAvatar);

  let loadingStatus = $state<AvatarRootProps["loadingStatus"]>("loading");
</script>

<Avatar.Root bind:loadingStatus class={cn("rounded-none after:rounded-none after:border-0", classList)}>
  <Avatar.Image src={avatar} alt="" class="size-full rounded-none" />
  <Avatar.Fallback class="rounded-none">
    {#if logo_uri && loadingStatus === "error"}
      <img src={preMadeAvatar} alt="" class="size-full" />
    {:else}
      {client_name?.slice(0, 2).toUpperCase()}
    {/if}
  </Avatar.Fallback>
</Avatar.Root>
