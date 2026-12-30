<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { Button } from "$ui/button";
  import Menu from "@lucide/svelte/icons/menu";
  import X from "@lucide/svelte/icons/x";
  import { scrollY } from "svelte/reactivity/window";
  import logoLight from "#lib/assets/MC-ID-BG.svg";
  import logoDark from "#lib/assets/MC-ID-White.svg";
  import { cn } from "#lib/utils";

  // `resolve` returns a relative path on the server, so compare names and not addresses.
  const menuItems = $derived(
    [
      { name: "Home", href: resolve("/") },
      { name: "Discord", href: "https://discord.tonantzintla.org" },
      { name: "Docs", href: "https://docs.mc-id.com" },
      { name: "GitHub", href: "https://github.com/Tonantzintla/MC-ID" }
    ].filter(({ name }) => name !== "Home" || page.url.pathname !== "/")
  );

  const showLoginButtons = $derived(page.url.pathname !== "/login");
  const isScrolled = $derived((scrollY.current ?? 0) > 50);

  let menuState = $state(false);
</script>

<header>
  <nav class="fixed z-50 w-full px-2">
    <div
      class={cn([
        "mx-auto max-w-6xl rounded-2xl border border-transparent px-6 transition-all duration-300 lg:px-12",
        isScrolled && "mt-2 max-w-4xl border-border bg-background/50 backdrop-blur-lg lg:px-5"
      ])}>
      <div class="relative flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4">
        <div class="flex w-full justify-between lg:w-auto">
          <a href={resolve("/")} aria-label="MC-ID home" class="flex items-center">
            <img
              src={logoDark}
              width="1024"
              height="1024"
              alt=""
              class="pointer-events-none hidden h-5.5 w-auto select-none dark:block" />
            <img
              src={logoLight}
              width="1024"
              height="1024"
              alt=""
              class="pointer-events-none h-8.5 w-auto select-none dark:hidden" />
          </a>

          <button
            onclick={() => (menuState = !menuState)}
            aria-label="Menu"
            aria-expanded={menuState}
            class="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden">
            <Menu class={["m-auto size-6 duration-200", menuState && "scale-0 rotate-180 opacity-0"]} />
            <X
              class={[
                "absolute inset-0 m-auto size-6 scale-0 -rotate-180 opacity-0 duration-200",
                menuState && "scale-100 rotate-0 opacity-100"
              ]} />
          </button>
        </div>

        <div class="absolute inset-0 m-auto hidden size-fit lg:block">
          <ul class="flex gap-8 text-sm">
            {#each menuItems as item, index (index)}
              <li>
                <!-- eslint-disable svelte/no-navigation-without-resolve -->
                <a href={item.href} class="block text-muted-foreground duration-150 hover:text-foreground">
                  {item.name}
                </a>
                <!-- eslint-enable svelte/no-navigation-without-resolve -->
              </li>
            {/each}
          </ul>
        </div>
        <div
          class={cn([
            "mb-6 w-full items-center justify-end space-y-8 rounded-3xl border bg-background p-6 shadow-2xl shadow-border/20 lg:m-0 lg:flex lg:w-fit lg:gap-6 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none dark:shadow-none",
            menuState ? "block" : "hidden"
          ])}>
          <div class="lg:hidden">
            <ul class="space-y-6 text-base">
              {#each menuItems as item, index (index)}
                <li>
                  <Button href={item.href} variant="link" class="block">
                    <span class="text-muted-foreground transition-colors group-hover/button:text-foreground">
                      {item.name}
                    </span>
                  </Button>
                </li>
              {/each}
            </ul>
          </div>
          <div
            class={[
              "flex w-full flex-col space-y-3 sm:flex-row sm:gap-3 sm:space-y-0 md:w-fit",
              // Invisible instead of gone: the buttons set the height of the header on wide screens.
              !showLoginButtons && "invisible max-lg:hidden"
            ]}>
            <Button variant="outline" size="sm" href="/login">Log in</Button>
            <Button href="/login?tab=sign-up" size="sm">Sign up</Button>
          </div>
        </div>
      </div>
    </div>
  </nav>
</header>
