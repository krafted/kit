<script lang="ts">
  import { composerPrompt, measureField } from '@kit/core/layout'
  import { submitOnEnter } from '@kit/core/keyboard'
  import type { HTMLTextareaAttributes } from 'svelte/elements'
  import { getTurn } from './turn'
  const turn = getTurn()
  let { onkeydown, value = $bindable(), ...rest }: HTMLTextareaAttributes = $props()
  function trackValue(field: HTMLTextAreaElement) {
    $effect(() => {
      void value
      if (field.form) measureField(field.form)
    })
  }
</script>

<textarea
  aria-label="Message"
  name="message"
  placeholder={composerPrompt(!!turn())}
  {...rest}
  bind:value
  {@attach trackValue}
  onkeydown={(event) => {
    onkeydown?.(event)
    submitOnEnter(event)
  }}></textarea>
