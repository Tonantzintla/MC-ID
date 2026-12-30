<script lang="ts">
  import * as AlertDialog from "$ui/alert-dialog";
  import { Button } from "$ui/button";
  import * as Form from "$ui/form";
  import * as Select from "$ui/select";
  import { Spinner } from "$ui/spinner";
  import { Textarea } from "$ui/textarea";
  import { untrack } from "svelte";
  import { defaults, superForm } from "sveltekit-superforms";
  import { zodClient } from "sveltekit-superforms/adapters/zod4";
  import { REPORT_STATUSES } from "#lib/constants/report-status";
  import { toastEnhance } from "#lib/toast";
  import type { PageData } from "./$types";
  import { handleReportSchema } from "./schema";

  const { report }: { report: PageData["oauthApp"]["oauthClientReports"][number] } = $props();

  let open = $state(false);

  const form = untrack(() => {
    const adapter = zodClient(handleReportSchema);
    const { id, status, resolutionNote } = report;
    return superForm(defaults({ reportID: id, status, resolutionNote: resolutionNote ?? "" }, adapter), {
      id,
      validators: adapter,
      dataType: "json",
      validationMethod: "onblur",
      resetForm: false
    });
  });
  const { form: formData, enhance, tainted, isTainted, submitting } = form;
</script>

<AlertDialog.Root bind:open>
  <AlertDialog.Trigger>
    {#snippet child({ props })}
      <Button {...props}>Handle report</Button>
    {/snippet}
  </AlertDialog.Trigger>
  <AlertDialog.Content>
    <form
      method="POST"
      action="?/handleReport"
      use:enhance={toastEnhance({
        loading: "Updating the report...",
        success: "Report updated",
        error: "Could not update the report. Try again.",
        onSuccess: () => (open = false)
      })}
      class="contents">
      <AlertDialog.Header>
        <AlertDialog.Title>Handle report</AlertDialog.Title>
        <AlertDialog.Description>
          Set the status of report <span class="font-semibold">{report.id}</span>.
        </AlertDialog.Description>
      </AlertDialog.Header>
      <Form.Field {form} name="status">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>Status</Form.Label>
            <Select.Root type="single" bind:value={$formData.status}>
              <Select.Trigger {...props} class="w-45">
                <span class="capitalize">{$formData.status.replace("_", " ")}</span>
              </Select.Trigger>
              <Select.Content>
                {#each REPORT_STATUSES as status (status)}
                  {@const label = status.replace("_", " ")}
                  <Select.Item value={status} {label} disabled={status === $formData.status}>
                    <span class="capitalize">{label}</span>
                  </Select.Item>
                {/each}
              </Select.Content>
            </Select.Root>
          {/snippet}
        </Form.Control>
        <Form.FieldErrors variant="single" />
      </Form.Field>
      <Form.Field {form} name="resolutionNote">
        <Form.Control>
          {#snippet children({ props })}
            <Form.Label>Resolution note</Form.Label>
            <Textarea {...props} bind:value={$formData.resolutionNote} />
          {/snippet}
        </Form.Control>
        <Form.FieldErrors variant="single" />
      </Form.Field>
      <AlertDialog.Footer>
        <AlertDialog.Cancel type="button">Cancel</AlertDialog.Cancel>
        <Form.Button disabled={!isTainted($tainted) || $submitting}>
          {#if $submitting}<Spinner data-icon="inline-start" />{/if}
          Save changes
        </Form.Button>
      </AlertDialog.Footer>
    </form>
  </AlertDialog.Content>
</AlertDialog.Root>
