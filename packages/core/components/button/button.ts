import { classes } from './button.gen'
import './button.gen.css'
export type ButtonOptions = {
  variant?: 'ghost' | 'outline' | 'secondary' | 'primary'
  shape?: 'circle' | 'squircle' | 'square' | 'rectangle' | 'pill'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
}
export function buttonVariants(props: ButtonOptions & { className?: string } = {}) {
  const { disabled, className } = props
  return [
    classes.base,
    classes[variantOf(props)],
    classes[shapeOf(props)],
    classes[sizeOf(props)],
    disabled && classes.disabled,
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

export const variantOf = (p: ButtonOptions) => p.variant ?? 'primary'
const sizeOf = (p: ButtonOptions) => p.size ?? 'md'
const shapeOf = (p: ButtonOptions) => p.shape ?? 'rectangle'
