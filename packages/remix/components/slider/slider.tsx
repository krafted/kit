import { ref, type Handle, type Props } from 'remix/component'
import { connectSlider, sliderClass, thumbClass, type SliderSize } from '@kit/core/slider'
type SliderProps = Omit<Props<'input'>, 'type' | 'size' | 'role' | 'children'> & {
  tooltip?: boolean
  variant?: 'default' | 'scrubber'
  size?: SliderSize
  stops?: readonly number[]
}
export function Slider(h: Handle<SliderProps>) {
  const attach = ref((node, signal) => signal.addEventListener('abort', connectSlider(node as HTMLElement)))
  return () => {
    const { size = 'md', tooltip, variant, stops, class: cls, style, ...input } = h.props
    return (
      <span
        mix={[attach]}
        class={[sliderClass, cls].join(' ')}
        style={style}
        data-stops={stops?.join(',')}
        data-value={input.value}
        data-value-tooltip={tooltip}
        data-variant={variant}
        data-size={size}
      >
        <input {...input} type="range" />
        <span class="kit-slider-track" aria-hidden="true"></span>
        <span aria-hidden="true" class={thumbClass} />
      </span>
    )
  }
}
