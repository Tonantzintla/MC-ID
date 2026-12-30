<script lang="ts">
  import { resolve } from "$app/paths";
  import LinkList from "$components/link-list.svelte";
  import Book from "@lucide/svelte/icons/book";
  import Code from "@lucide/svelte/icons/code";
  import LinkIcon from "@lucide/svelte/icons/link";
  import User from "@lucide/svelte/icons/user";

  const quickLinks = [
    {
      title: "Profile Settings",
      description: "Manage your account details and preferences.",
      href: resolve("dashboard/settings/profile"),
      icon: User
    },
    {
      title: "Connections",
      description: "Link your Minecraft and Discord accounts.",
      href: resolve("dashboard/connections"),
      icon: LinkIcon
    },
    {
      title: "Developer Dashboard",
      description: "Register applications and manage API keys.",
      href: resolve("dashboard/developer"),
      icon: Code
    },
    {
      title: "Documentation",
      description: "Learn how to integrate MC-ID into your projects.",
      href: "https://docs.mc-id.com",
      icon: Book,
      external: true
    }
  ];
</script>

<LinkList title="Dashboard" links={quickLinks} />
