<script lang="ts">
  import { Button } from "$ui/button";
  import * as Form from "$ui/form";
  import { Input } from "$ui/input";
  import CircleMinus from "@lucide/svelte/icons/circle-minus";
  import { tick, untrack } from "svelte";
  import { slide } from "svelte/transition";
  import type { Infer, SuperForm } from "sveltekit-superforms";
  import type { AppSchema } from "./schema";

  const {
    appForm,
    name,
    legend,
    description,
    itemLabel,
    placeholder,
    addLabel
  }: {
    appForm: SuperForm<Infer<AppSchema>>;
    name: "redirectUris" | "contacts" | "postLogoutRedirectUris";
    legend?: string;
    description: string;
    itemLabel: string;
    placeholder: string;
    addLabel: string;
  } = $props();
  const { form, errors } = untrack(() => appForm);

  let fieldset = $state<HTMLFieldSetElement | null>(null);
  const hasErrors = $derived(Object.values($errors[name] ?? {}).some(Boolean));

  async function add() {
    $form[name] = [...$form[name], ""];
    await tick();
    Array.from(fieldset?.querySelectorAll("input") ?? [])
      .at(-1)
      ?.focus();
  }
</script>

<Form.Fieldset form={appForm} {name} bind:ref={fieldset}>
  {#if legend}<Form.Legend>{legend}</Form.Legend>{/if}
  <Form.Description>{description}</Form.Description>
  {#each $form[name] as _, i (i)}
    <Form.ElementField form={appForm} name="{name}[{i}]">
      <Form.Control>
        {#snippet children({ props })}
          <Form.Label>{itemLabel} {i + 1}</Form.Label>
          <div class="relative">
            <Input
              {...props}
              bind:value={$form[name][i]}
              inputmode={name === "contacts" ? "email" : "url"}
              {placeholder} />
            <Button
              aria-label="Remove {itemLabel} {i + 1}"
              variant="link"
              size="icon"
              class="group absolute top-1/2 right-2 size-auto -translate-y-1/2"
              onclick={() => ($form[name] = $form[name].filter((_, j) => j !== i))}>
              <CircleMinus
                class="text-destructive opacity-50 transition-opacity duration-300 group-hover:opacity-100" />
            </Button>
          </div>
        {/snippet}
      </Form.Control>
      <Form.FieldErrors variant="single" />
    </Form.ElementField>
  {/each}
  <Form.FieldErrors />

  {#if $form[name].includes("")}
    <Form.Description>Fill in the empty field before you add another.</Form.Description>
  {:else if $form[name].length === 0 || !hasErrors}
    <div transition:slide>
      <Button variant="outline" size="sm" class="mt-2" onclick={add}>{addLabel}</Button>
    </div>
  {/if}
</Form.Fieldset>
