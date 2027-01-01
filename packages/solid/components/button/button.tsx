import { splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { variantOf, buttonVariants, isBlocked, busyProps, type ButtonOptions } from '@kit/core/button'
export { buttonVariants }
export type ButtonProps = ButtonOptions &
  (
    | (JSX.ButtonHTMLAttributes<HTMLButtonElement> & { href?: never })
    | (JSX.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
  )
export function Button(props: ButtonProps) {
  const [p, rest] = splitProps(props, [
    'material',
    'variant',
    'shape',
    'size',
    'class',
    'href',
    'disabled',
    'loading',
  ])
  const link = () => p.href !== undefined
  return (
    <Dynamic
      component={link() ? 'a' : 'button'}
      type={link() ? undefined : 'button'}
      {...rest}
      {...state(p.href, isBlocked(p))}
      {...busyProps(p.loading)}
      data-slot="button"
      data-variant={variantOf(p)}
      class={buttonVariants({ ...p, className: p.class })}
    />
  )
}
function state(href?: string, disabled?: boolean) {
  if (href === undefined) return { disabled }
  return disabled
    ? {
        role: 'link' as const,
        'aria-disabled': true,
        tabIndex: -1,
        href: undefined,
        onClick: (event: MouseEvent) => event.preventDefault(),
      }
    : { href }
}
