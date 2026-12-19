<script lang="ts">
  import { cn } from "$utils.js";
  import { PinInput as InputOTPPrimitive } from "bits-ui";

  let {
    ref = $bindable(null),
    inputRef = $bindable(null),
    class: className,
    value = $bindable(""),
    ...restProps
  }: InputOTPPrimitive.RootProps = $props();
</script>

<InputOTPPrimitive.Root
  bind:ref
  bind:inputRef
  bind:value
  data-slot="input-otp"
  spellcheck={false}
  class={cn("cn-input-otp flex items-center has-disabled:opacity-50", "disabled:cursor-not-allowed", className)}
  {...restProps} />
