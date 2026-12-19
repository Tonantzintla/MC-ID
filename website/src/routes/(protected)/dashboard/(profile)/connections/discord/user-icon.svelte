<script lang="ts">
  import UserRound from "@lucide/svelte/icons/user-round";

  interface props {
    account: {
      data: Record<string, never>;
    };
    class?: string;
  }

  const { class: className = "size-12", account }: props = $props();
  const { data } = $derived(account);

  let errored = $state(false);
</script>

{#if !data.image_url || errored}
  <div class="{className} flex items-center justify-center rounded-full bg-black bg-blend-darken select-none">
    <UserRound />
  </div>
{:else}
  <img
    loading="lazy"
    class="{className} rounded-full"
    src={data.image}
    alt="User Icon"
    onerror={() => (errored = true)} />
{/if}
