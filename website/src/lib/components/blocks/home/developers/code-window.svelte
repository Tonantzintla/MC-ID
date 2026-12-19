<script lang="ts">
  import { html } from "./code";
</script>

<div class="overflow-hidden rounded-xl border bg-card shadow-lg">
  <div class="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
    <!-- eslint-disable shadcn/no-raw-colors -- macOS-style window dots, decorative -->
    <div class="flex gap-1.5" aria-hidden="true">
      <div class="size-3 rounded-full bg-red-500/80"></div>
      <div class="size-3 rounded-full bg-yellow-500/80"></div>
      <div class="size-3 rounded-full bg-green-500/80"></div>
    </div>
    <!-- eslint-enable shadcn/no-raw-colors -->
    <div class="ml-2 font-mono text-xs text-muted-foreground">auth.ts</div>
  </div>
  <div class="code overflow-x-auto p-2 text-sm">
    {@html html}
  </div>
</div>

<style>
  /* Keep code lines intact; the wrapper scrolls sideways on narrow screens. */
  .code :global(pre) {
    white-space: pre;
    width: max-content;
  }
</style>
