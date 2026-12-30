<script lang="ts">
  import { resolve } from "$app/paths";
  import ErrorMessage from "$components/error-message.svelte";
  import Header from "$components/header.svelte";
</script>

<Header />

<main class="pt-32">
  <ErrorMessage href={resolve("/")} action="Go to the homepage" />
</main>
