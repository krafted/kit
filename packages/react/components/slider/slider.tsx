'use client'
import type { ComponentProps } from 'react'
import { connectSlider, sliderClass, thumbClass, type SliderSize } from '@kit/core/slider'
type Props = Omit<ComponentProps<'input'>, 'type' | 'size' | 'role' | 'children'> & {
  tooltip?: boolean
  variant?: 'default' | 'scrubber'
  size?: SliderSize
  stops?: readonly number[]
}
export function Slider({ size = 'md', tooltip, variant, stops, className, style, ...props }: Props) {
  return (
    <span
      className={[sliderClass, className].join(' ')}
      style={style}
      data-stops={stops?.join(',')}
      data-value={props.value}
      data-value-tooltip={tooltip}
      data-variant={variant}
      data-size={size}
      ref={connectSlider}
    >
      <input {...props} type="range" />
      <span className="kit-slider-track" aria-hidden="true"></span>
      <span aria-hidden="true" className={thumbClass} />
    </span>
  )
}
