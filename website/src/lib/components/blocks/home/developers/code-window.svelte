<script lang="ts">
  import { page } from "$app/state";
</script>

<div class="overflow-hidden rounded-xl border bg-card shadow-lg">
  <div class="border-b bg-muted/50 px-4 py-3 font-mono text-xs text-muted-foreground">auth.ts</div>
  <div class="code overflow-x-auto p-2 text-sm">
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- our own code sample, highlighted by #lib/server/code-sample -->
    {@html page.data.codeSampleHtml}
  </div>
</div>

<style>
  /* Keep code lines intact; the wrapper scrolls sideways on narrow screens. */
  .code :global(pre) {
    white-space: pre;
    width: max-content;
  }
</style>
