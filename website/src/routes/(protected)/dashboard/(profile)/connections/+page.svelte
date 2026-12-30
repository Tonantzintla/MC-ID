<script lang="ts">
  import { resolve } from "$app/paths";
  import LinkList from "$components/link-list.svelte";
  import MessageCircleMore from "@lucide/svelte/icons/message-circle-more";
  import Pickaxe from "@lucide/svelte/icons/pickaxe";

  const quickLinks = [
    {
      title: "Minecraft",
      description: "Manage your linked Minecraft accounts.",
      href: resolve("dashboard/connections/minecraft"),
      icon: Pickaxe
    },
    {
      title: "Discord",
      description: "Manage your linked Discord account.",
      href: resolve("dashboard/connections/discord"),
      icon: MessageCircleMore
    }
  ];
</script>

<LinkList title="Connections" links={quickLinks} />
