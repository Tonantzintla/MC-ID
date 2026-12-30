<script lang="ts">
  import { resolve } from "$app/paths";
  import ErrorMessage from "$components/error-message.svelte";
</script>

<ErrorMessage href={resolve("dashboard")} action="Go to the dashboard" />
