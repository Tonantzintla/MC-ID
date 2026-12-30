<script lang="ts" module>
  import type { LucideIcon } from "@lucide/svelte";
  import CodeXmlIcon from "@lucide/svelte/icons/code-xml";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import Eye from "@lucide/svelte/icons/eye";
  import FingerprintPattern from "@lucide/svelte/icons/fingerprint-pattern";
  import HouseIcon from "@lucide/svelte/icons/house";
  import Key from "@lucide/svelte/icons/key";
  import Link from "@lucide/svelte/icons/link";
  import MessageCircleMore from "@lucide/svelte/icons/message-circle-more";
  import Pickaxe from "@lucide/svelte/icons/pickaxe";
  import Settings2Icon from "@lucide/svelte/icons/settings-2";
  import UserIcon from "@lucide/svelte/icons/user";

  type NavLink = { title: string; url: string; icon: LucideIcon; target?: "_blank"; subItems?: undefined };

  export type NavItem = NavLink | { title: string; icon: LucideIcon; subItems: NavLink[] };

  const data = {
    navMain: [
      { title: "Home", url: "/dashboard", icon: HouseIcon },
      {
        title: "Settings",
        icon: Settings2Icon,
        subItems: [
          { title: "Profile", url: "/dashboard/settings/profile", icon: UserIcon },
          { title: "Security", url: "/dashboard/settings/security", icon: FingerprintPattern },
          { title: "Privacy", url: "/dashboard/settings/privacy", icon: Eye }
        ]
      },
      {
        title: "Connections",
        icon: Link,
        subItems: [
          { title: "Minecraft", url: "/dashboard/connections/minecraft", icon: Pickaxe },
          { title: "Discord", url: "/dashboard/connections/discord", icon: MessageCircleMore }
        ]
      }
    ],
    navDeveloper: [
      { title: "Apps", url: "/dashboard/developer/apps", icon: CodeXmlIcon },
      { title: "Keys", url: "/dashboard/developer/keys", icon: Key },
      { title: "Documentation", url: "https://docs.mc-id.com", icon: ExternalLink, target: "_blank" },
      { title: "API Reference", url: "/api", icon: ExternalLink, target: "_blank" }
    ],
    navAdmin: [
      { title: "User Management", url: "/dashboard/admin/users", icon: UserIcon },
      { title: "API Key Management", url: "/dashboard/admin/api-keys", icon: Key },
      { title: "OAuth Apps Management", url: "/dashboard/admin/oauth-apps", icon: CodeXmlIcon }
    ]
  } satisfies Record<string, NavItem[]>;
</script>

<script lang="ts">
  import { page } from "$app/state";
  import ThemeSelector from "$components/theme-selector.svelte";
  import { Button } from "$ui/button";
  import * as Sidebar from "$ui/sidebar";
  import { PersistedState } from "runed";
  import logo from "#lib/assets/MC-ID-White.svg";
  import { isAdmin } from "#lib/roles";
  import NavUser from "./nav-user.svelte";
  import Nav from "./nav.svelte";

  const sidebarsState = new PersistedState("mcidSidebarsState", {
    userSidebar: true,
    devSidebar: false,
    adminSidebar: true
  });
</script>

<Sidebar.Root>
  <Sidebar.Header>
    <Button href="/dashboard" class="flex items-center justify-start" variant="ghost">
      <span class="flex items-center gap-2">
        <img
          src={logo}
          width="1024"
          height="1024"
          alt=""
          class="pointer-events-none h-6 w-auto invert select-none dark:invert-0" />
        <span class="text-lg">MC-ID</span>
      </span>
    </Button>
  </Sidebar.Header>
  <Sidebar.Content>
    <Nav title="Dashboard" items={data.navMain} bind:open={sidebarsState.current.userSidebar} />
    <Nav title="Developer" items={data.navDeveloper} bind:open={sidebarsState.current.devSidebar} />
    {#if isAdmin(page.data.user)}
      <Nav title="Admin" items={data.navAdmin} bind:open={sidebarsState.current.adminSidebar} />
    {/if}
  </Sidebar.Content>
  <Sidebar.Footer class="flex-row">
    <NavUser />
    <ThemeSelector />
  </Sidebar.Footer>
  <Sidebar.Rail />
</Sidebar.Root>
