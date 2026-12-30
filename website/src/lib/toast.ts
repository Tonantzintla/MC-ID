import { isHttpError } from "@sveltejs/kit";
import { toast } from "svelte-sonner";
import type { FormOptions, SuperFormEvents } from "sveltekit-superforms";

/** Superforms events that show one toast per submit: loading, a note after two seconds, then the result. */
export function toastEnhance<T extends Record<string, unknown>, M>({
  loading,
  success,
  error,
  onSubmit,
  onSuccess
}: {
  loading: string;
  /** Leave out when the page change already shows the result. */
  success?: string;
  /** Shown when the server sends no text of its own. */
  error: string;
  onSubmit?: FormOptions<T, M>["onSubmit"];
  onSuccess?: () => void;
}): SuperFormEvents<T, M> {
  let id: string | number;
  let slow: ReturnType<typeof setTimeout>;

  const succeed = () => {
    if (success) toast.success(success, { id });
    else toast.dismiss(id);
    onSuccess?.();
  };

  return {
    onSubmit: async (event) => {
      await onSubmit?.(event);
      id = toast.loading(loading);
      slow = setTimeout(() => toast.loading("This is taking longer than expected...", { id }), 2000);
    },
    onResult: ({ result }) => {
      clearTimeout(slow);
      // Superforms skips onUpdate when the action redirects.
      if (result.type === "redirect") succeed();
    },
    onUpdate: ({ form, result }) => {
      if (result.type === "success") succeed();
      else toast.error(result.data.error ?? (form.valid ? error : "Check the marked fields and try again."), { id });
    },
    onError: () => {
      toast.error(error, { id });
    }
  };
}

/** Shows a toast for a remote call. Resolves to false when it failed, so callers can stop. */
export async function toastAction(
  action: Promise<unknown>,
  { loading, success, error }: { loading: string; success: string; error: string }
) {
  const id = toast.loading(loading);
  try {
    await action;
    toast.success(success, { id });
    return true;
  } catch (err) {
    // A 4xx from a remote function carries text written for the user; anything else does not.
    toast.error(isHttpError(err) && err.status < 500 ? err.body.message : error, { id });
    return false;
  }
}
