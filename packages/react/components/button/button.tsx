'use client'
import type { ComponentProps } from 'react'
import { buttonChild } from '../../lib/button-child'
import { buttonVariants, isBlocked, busyProps, variantOf, type ButtonOptions } from '@kit/core/button'
export { buttonVariants }
type Native = ComponentProps<'button'> & { href?: never }
type Link = ComponentProps<'a'> & { href: string }
export type ButtonProps = ButtonOptions & { asChild?: boolean } & (Native | Link)

export function Button({
  variant,
  material,
  size,
  shape,
  disabled,
  loading,
  asChild,
  className,
  ...rest
}: ButtonProps) {
  const blocked = isBlocked({ disabled, loading })
  const attrs = {
    ...busyProps(loading),
    'data-slot': 'button',
    'data-variant': variantOf({ variant }),
    className: buttonVariants({ material, variant, size, shape, disabled, loading, className }),
  }
  if (asChild) return buttonChild({ ...rest, ...attrs, inert: blocked, 'aria-disabled': blocked })
  return renderButton(rest, attrs, blocked)
}
function renderButton(props: Native | Link, attrs: { className: string }, disabled?: boolean) {
  if (props.href !== undefined) {
    if (disabled)
      return (
        <a
          {...props}
          {...attrs}
          href={undefined}
          role="link"
          aria-disabled
          tabIndex={-1}
          onClick={undefined}
        />
      )
    return <a {...props} {...attrs} />
  }
  return <button type="button" {...props} {...attrs} disabled={disabled} />
}
