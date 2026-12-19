<script lang="ts" module>
  export { rolesSnippet };
</script>

<script lang="ts">
  import { Badge } from "$ui/badge";
  import type { UserRole } from "#lib/roles";
</script>

{#snippet rolesSnippet({ roles }: { roles: UserRole[] })}
  {#each roles as role, index (index)}
    <Badge variant="outline" class="mr-1"><span class="capitalize">{role}</span></Badge>
  {/each}
{/snippet}
