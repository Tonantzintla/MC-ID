<script lang="ts" module>
  export { rolesSnippet };
</script>

<script lang="ts">
  import { Badge } from "$ui/badge";
</script>

{#snippet rolesSnippet({ roles }: { roles: string[] })}
  {#each roles as role, index (index)}
    <Badge variant="outline" class="mr-1"><span class="capitalize">{role}</span></Badge>
  {/each}
{/snippet}
