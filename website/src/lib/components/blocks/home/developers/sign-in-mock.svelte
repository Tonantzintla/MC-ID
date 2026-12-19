<script lang="ts">
  import { Button } from "$ui/button";
  import logo from "#lib/assets/favicon.svg";
</script>

<!-- Illustration only: inert keeps the fake button out of the tab order. -->
<div class="flex flex-col items-center rounded-xl border bg-card p-8 text-center shadow-lg" inert>
  <p class="font-semibold">Your app</p>
  <p class="mt-1 text-sm text-muted-foreground">Sign in to continue</p>
  <Button variant="outline" size="lg" class="mt-6 w-full">
    <img src={logo} alt="" class="size-5 rounded-sm" />
    Sign in with MC-ID
  </Button>
</div>
