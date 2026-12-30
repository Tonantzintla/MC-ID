<script lang="ts">
  import { resolve } from "$app/paths";
  import MinecraftAvatar from "$components/minecraft-avatar.svelte";
  import { Button } from "$ui/button";
  import * as HoverCard from "$ui/hover-card";
  import CalendarDaysIcon from "@lucide/svelte/icons/calendar-days";
  import type { InferSelectModel } from "drizzle-orm";
  import type { minecraftAccount as minecraftAccountSchema } from "#lib/shared/db/schema";
  import DateTooltip from "./date-tooltip.svelte";

  const { minecraftAccount }: { minecraftAccount?: InferSelectModel<typeof minecraftAccountSchema> | null } = $props();
</script>

{#if minecraftAccount}
  <HoverCard.Root>
    <HoverCard.Trigger
      href={resolve("/(protected)/dashboard/(admin)/admin/users/[userID]", { userID: minecraftAccount.userId })}>
      {#snippet child({ props })}
        <Button {...props} variant="ghost" class="p-1">
          <MinecraftAvatar account={minecraftAccount} class="size-6" />
          {minecraftAccount.username}
        </Button>
      {/snippet}
    </HoverCard.Trigger>
    <HoverCard.Content class="w-85">
      <div class="flex justify-start gap-4">
        <MinecraftAvatar account={minecraftAccount} />
        <div class="space-y-1">
          <h4 class="text-sm font-semibold">{minecraftAccount.username}</h4>
          <p class="text-sm break-all text-muted-foreground">
            {minecraftAccount.uuid}
          </p>
          <div class="flex items-center pt-2">
            <CalendarDaysIcon class="me-2 size-4 opacity-70" />
            <span class="text-xs text-muted-foreground">
              Joined <DateTooltip date={minecraftAccount.createdAt} size="xs" />
            </span>
          </div>
        </div>
      </div>
    </HoverCard.Content>
  </HoverCard.Root>
{:else}
  <span class="text-sm text-muted-foreground">No linked Minecraft account</span>
{/if}
