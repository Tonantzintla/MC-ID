<script lang="ts">
  import { resolve } from "$app/paths";
  import ComparisonTable from "$components/blocks/compare/comparison-table.svelte";
  import { Button } from "$ui/button";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import { features } from "#lib/constants/comparison";

  // The rows that separate MC-ID from doing Microsoft sign-in yourself; the rest live on /compare.
  const rows = features.filter((f) =>
    [
      "How the player proves ownership",
      "Your app can act as the player",
      "Approval needed before you can use it",
      "Works with standard OpenID Connect libraries",
      "Players can see and revoke apps"
    ].includes(f.label)
  );
</script>

<section id="comparison" class="py-16 md:py-24">
  <div class="mx-auto max-w-6xl px-6">
    <div class="max-w-2xl">
      <h2 class="text-3xl font-bold tracking-tight text-balance lg:text-4xl">Why not use Microsoft login?</h2>
      <p class="mt-4 text-pretty text-muted-foreground">
        You can, but Mojang has to approve your app first, and you end up holding the player's Minecraft token, which is
        enough to play as them. MC-ID only tells you which accounts they own. Here's how it stacks up against that and
        the other Minecraft login services.
      </p>
    </div>

    <div class="mt-10">
      <ComparisonTable features={rows} />
    </div>

    <Button href={resolve("/compare")} variant="outline" size="lg" class="mt-8">
      Compare all {features.length} features <ArrowRight />
    </Button>
  </div>
</section>
