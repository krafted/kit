<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { connectToggle, toggleClass, thumbClass, type ToggleSize } from '@kit/core/toggle'
  type Props = Omit<HTMLInputAttributes, 'size' | 'role' | 'children' | 'type'> & { size?: ToggleSize }
  let { size = 'md', checked = $bindable(), class: cls, style, ...input }: Props = $props()
</script>

<span class={[toggleClass, cls]} {style} data-size={size} {@attach connectToggle}>
  <input {...input} type="checkbox" role="switch" bind:checked />
  <span class={thumbClass} aria-hidden="true"></span>
</span>
