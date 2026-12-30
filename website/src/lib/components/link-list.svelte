<script lang="ts">
  import * as Card from "$ui/card";
  import * as Item from "$ui/item";
  import { Separator } from "$ui/separator";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import type { Component } from "svelte";

  const {
    title,
    description,
    links
  }: {
    title: string;
    description?: string;
    links: { title: string; description: string; href: string; icon: Component; external?: boolean }[];
  } = $props();
</script>

<Card.Root class="w-full bg-background">
  <Card.Header>
    <Card.Title>{title}</Card.Title>
    {#if description}<Card.Description>{description}</Card.Description>{/if}
  </Card.Header>

  <Separator />

  <Card.Content class="flex w-full flex-col gap-4">
    {#each links as link (link.href)}
      <Item.Root variant="outline">
        {#snippet child({ props })}
          <!-- eslint-disable svelte/no-navigation-without-resolve -->
          <a
            href={link.href}
            target={link.external ? "_blank" : undefined}
            rel={link.external ? "noreferrer" : undefined}
            {...props}>
            <Item.Media variant="icon">
              <link.icon />
            </Item.Media>
            <Item.Content>
              <Item.Title>{link.title}</Item.Title>
              <Item.Description>
                {link.description}
              </Item.Description>
            </Item.Content>
            <Item.Actions>
              {#if link.external}
                <ExternalLink class="size-4" />
              {:else}
                <ChevronRight class="size-4" />
              {/if}
            </Item.Actions>
          </a>
          <!-- eslint-enable svelte/no-navigation-without-resolve -->
        {/snippet}
      </Item.Root>
    {/each}
  </Card.Content>
</Card.Root>
