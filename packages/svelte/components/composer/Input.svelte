<script lang="ts">
  import { submitOnEnter } from '@kit/core/keyboard'
  import type { HTMLTextareaAttributes } from 'svelte/elements'
  let { onkeydown, value = $bindable(), ...rest }: HTMLTextareaAttributes = $props()
</script>

<textarea
  aria-label="Message"
  name="message"
  placeholder="Send a message..."
  {...rest}
  bind:value
  onkeydown={(event) => {
    onkeydown?.(event)
    submitOnEnter(event)
  }}></textarea>
