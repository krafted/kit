<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { connectSlider, sliderClass, thumbClass, type SliderSize } from '@kit/core/slider'
  type Props = Omit<HTMLInputAttributes, 'size' | 'role' | 'children' | 'type'> & {
    tooltip?: boolean
    variant?: 'default' | 'scrubber'
    size?: SliderSize
    stops?: readonly number[]
  }
  let {
    size = 'md',
    tooltip,
    variant,
    stops,
    value = $bindable(),
    class: cls,
    style,
    ...input
  }: Props = $props()
</script>

<span
  class={[sliderClass, cls]}
  {style}
  data-stops={stops?.join(',')}
  data-value={value}
  data-value-tooltip={tooltip}
  data-variant={variant}
  data-size={size}
  {@attach connectSlider}
>
  <input {...input} type="range" bind:value />
  <span class="kit-slider-track" aria-hidden="true"></span><span class={thumbClass} aria-hidden="true"></span>
</span>
