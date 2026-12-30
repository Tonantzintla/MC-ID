<script lang="ts">
  import { page } from "$app/state";
  import { Button } from "$ui/button";
  import * as Empty from "$ui/empty";

  const { href, action }: { href: string; action: string } = $props();

  const text = $derived.by(() => {
    if (page.status >= 500) return "This is a problem on our side. Reload the page to try again.";
    // SvelteKit's own text for an address without a page; other 4xx texts are written for the user.
    if (page.error?.message === "Not Found") return "There is no page at this address. Check it for typos.";
    return page.error?.message;
  });
</script>

<Empty.Root>
  <Empty.Header>
    <Empty.Title><h1>{page.status === 404 ? "Page not found" : "Something went wrong"}</h1></Empty.Title>
    <Empty.Description>{text}</Empty.Description>
  </Empty.Header>
  <Empty.Content>
    <Button {href}>{action}</Button>
  </Empty.Content>
</Empty.Root>
