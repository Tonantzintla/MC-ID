<script lang="ts">
  import { page } from "$app/state";
  import ThemeSelector from "$components/theme-selector.svelte";
  import * as Tabs from "$ui/tabs";
  import { cubicOut } from "svelte/easing";
  import { crossfade } from "svelte/transition";
  import type { PageProps } from "./$types";
  import LoginForm from "./login-form.svelte";
  import SignupForm from "./signup-form.svelte";

  let { data }: PageProps = $props();

  let value = $derived<"login" | "sign-up">(page.url.searchParams.get("tab") === "sign-up" ? "sign-up" : "login");

  const tabs = [
    { title: "Log In", value: "login" },
    { title: "Sign Up", value: "sign-up" }
  ];

  const [send, receive] = crossfade({
    duration: 300,
    easing: cubicOut
  });
</script>

<Tabs.Root bind:value>
  <Tabs.List class="grid w-full grid-cols-2 gap-4 bg-background">
    {#each tabs as tab (tab.value)}
      <Tabs.Trigger
        value={tab.value}
        class="relative border-none data-[state=active]:bg-transparent dark:data-[state=active]:bg-transparent">
        {#if value === tab.value}
          <div
            class="absolute inset-0 rounded-md bg-primary"
            in:send={{ key: "active-tab" }}
            out:receive={{ key: "active-tab" }}>
          </div>
        {/if}
        <div class={["relative", value === tab.value && "text-primary-foreground"]}>
          {tab.title}
        </div>
      </Tabs.Trigger>
    {/each}
  </Tabs.List>
  <Tabs.Content value="login">
    <LoginForm {data} onSignUp={() => (value = "sign-up")} />
  </Tabs.Content>
  <Tabs.Content value="sign-up">
    <SignupForm {data} onLogin={() => (value = "login")} />
  </Tabs.Content>
</Tabs.Root>

<div class="fixed right-4 bottom-4 rounded-md bg-card">
  <ThemeSelector />
</div>
