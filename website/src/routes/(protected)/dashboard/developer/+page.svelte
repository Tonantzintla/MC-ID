<script lang="ts">
  import { resolve } from "$app/paths";
  import LinkList from "$components/link-list.svelte";
  import Book from "@lucide/svelte/icons/book";
  import Braces from "@lucide/svelte/icons/braces";
  import CodeXmlIcon from "@lucide/svelte/icons/code-xml";
  import Key from "@lucide/svelte/icons/key";

  const quickLinks = [
    {
      title: "Apps",
      description: "Register and manage your applications.",
      href: resolve("dashboard/developer/apps"),
      icon: CodeXmlIcon
    },
    {
      title: "API Keys",
      description: "Create and manage your API keys.",
      href: resolve("dashboard/developer/keys"),
      icon: Key
    },
    {
      title: "Documentation",
      description: "Read the MC-ID developer documentation.",
      href: "https://docs.mc-id.com",
      icon: Book,
      external: true
    },
    {
      title: "API Reference",
      description: "Explore the MC-ID API reference.",
      href: resolve("api"),
      icon: Braces,
      external: true
    }
  ];
</script>

<div class="mx-auto mb-8 flex max-w-xl flex-col justify-start gap-8 self-center px-2 md:px-0">
  <LinkList title="Developer Dashboard" links={quickLinks} />
</div>
