'use client'
import type { ComponentProps } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { buttonVariants, type ButtonOptions } from '@kit/core/button'
export { buttonVariants }
type Native = ComponentProps<'button'> & { href?: never }
type Link = ComponentProps<'a'> & { href: string }
export type ButtonProps = ButtonOptions & { asChild?: boolean } & (Native | Link)

export function Button({ variant, size, shape, disabled, asChild, className, ...rest }: ButtonProps) {
  const attrs = {
    'data-slot': 'button',
    'data-variant': variant ?? 'primary',
    className: buttonVariants({ variant, size, shape, disabled, className }),
  }
  if (asChild) return <Slot {...rest} {...attrs} inert={disabled} aria-disabled={disabled} />
  return renderButton(rest, attrs, disabled)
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
