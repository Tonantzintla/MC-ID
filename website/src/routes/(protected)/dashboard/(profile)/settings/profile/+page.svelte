<script lang="ts">
  import * as Card from "$ui/card";
  import { Separator } from "$ui/separator";
  import type { PageProps } from "./$types";
  import DeletionForm from "./deletion-form.svelte";
  import ProfileForm from "./profile-form.svelte";

  const { data }: PageProps = $props();
</script>

<Card.Root class="w-full bg-background">
  <Card.Header>
    <Card.Title>Profile</Card.Title>
  </Card.Header>

  <Separator />

  <Card.Content>
    <ProfileForm {data} />
  </Card.Content>
</Card.Root>

<Card.Root class="w-full border-destructive/10 bg-destructive/5">
  <Card.Header>
    <Card.Title>Danger Zone</Card.Title>
    <Card.Description>
      This permanently deletes your account, your linked accounts, your OAuth apps and your API keys. Sites and servers
      that use them stop working with MC-ID. You cannot undo this.
    </Card.Description>
  </Card.Header>

  <Separator class="bg-destructive/10" />

  <Card.Content>
    <DeletionForm {data} />
  </Card.Content>
</Card.Root>
