import { splitProps, onMount, onCleanup, type JSX } from 'solid-js'
import { connectSlider, sliderClass, thumbClass, type SliderSize } from '@kit/core/slider'
type Props = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'role' | 'children'> & {
  tooltip?: boolean
  variant?: 'default' | 'scrubber'
  size?: SliderSize
  stops?: readonly number[]
}
export function Slider(props: Props) {
  const [local, input] = splitProps(props, ['tooltip', 'variant', 'size', 'stops', 'class', 'style'])
  function attach(node: HTMLElement) {
    onMount(() => onCleanup(connectSlider(node)))
  }
  return (
    <span
      ref={attach}
      class={[sliderClass, local.class].join(' ')}
      style={local.style}
      data-stops={local.stops?.join(',')}
      data-value={input.value}
      data-value-tooltip={local.tooltip}
      data-variant={local.variant}
      data-size={local.size ?? 'md'}
    >
      <input {...input} type="range" />
      <span class="kit-slider-track" aria-hidden="true"></span>
      <span aria-hidden="true" class={thumbClass} />
    </span>
  )
}
