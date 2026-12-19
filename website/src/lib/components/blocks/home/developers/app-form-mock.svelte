<script lang="ts">
  import { Input } from "$ui/input";
  import { Label } from "$ui/label";

  // Unique per instance: the section renders this mock twice (mobile and desktop).
  const uid = $props.id();

  // Field names match the real create-app form in the developer dashboard.
  const fields = [
    { label: "App Name", value: "My Minecraft Server" },
    { label: "URI", value: "https://example.com" },
    { label: "Redirect URI", value: "http://localhost:3000/cb" }
  ];
</script>

<!-- Illustration only: inert keeps it out of the tab order and away from screen readers as a form. -->
<div class="rounded-xl border bg-card p-6 shadow-lg" inert>
  <p class="font-semibold">Create app</p>
  <div class="mt-4 space-y-4">
    {#each fields as { label, value }, i (label)}
      <div class="space-y-2">
        <Label for="{uid}-{i}">{label}</Label>
        <Input id="{uid}-{i}" {value} readonly />
      </div>
    {/each}
  </div>
</div>
