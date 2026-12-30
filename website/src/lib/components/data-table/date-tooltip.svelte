<script lang="ts">
  import { Button, type ButtonSize } from "$ui/button";
  import * as Tooltip from "$ui/tooltip";
  import { format, formatDistanceToNowStrict } from "date-fns";

  const { date, size }: { date: Date; size?: ButtonSize } = $props();
</script>

<Tooltip.Root>
  <Tooltip.Trigger>
    {#snippet child({ props })}
      <Button class="h-auto p-1" variant="ghost" {size} {...props}>
        {formatDistanceToNowStrict(date, { addSuffix: true })}
      </Button>
    {/snippet}
  </Tooltip.Trigger>
  <Tooltip.Content>
    <p>{format(date, "Pp")}</p>
  </Tooltip.Content>
</Tooltip.Root>
