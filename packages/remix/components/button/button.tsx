import { type Handle, type Props, on } from 'remix/component'
import { variantOf, buttonVariants, isBlocked, busyProps, type ButtonOptions } from '@kit/core/button'
export { buttonVariants }
export type ButtonProps = ButtonOptions &
  ((Props<'button'> & { href?: never }) | (Props<'a'> & { href: string })) & {
    onClick?: (e: MouseEvent) => void
  }
export function Button(h: Handle<ButtonProps>) {
  return () => {
    const { class: cls, material, variant, shape, size, loading, disabled, onClick, ...props } = h.props
    const options = { material, variant, shape, size, loading, disabled }
    const blocked = isBlocked(options)
    const attrs = {
      'data-slot': 'button',
      'data-variant': variantOf(options),
      class: [buttonVariants(options), cls].join(' '),
      ...busyProps(loading),
    }
    const click = (e: MouseEvent) => (blocked ? e.preventDefault() : onClick?.(e))
    if (props.href !== undefined) {
      if (blocked) return <a {...props} {...attrs} href={undefined} aria-disabled="true" inert />
      return (
        <a
          {...props}
          {...attrs}
          mix={[props.mix, on('click', (e) => click(e))]}
          href={props.href}
          aria-disabled={blocked}
          inert={blocked}
        />
      )
    }
    return (
      <button
        type="button"
        {...props}
        {...attrs}
        mix={[props.mix, on('click', (e) => click(e))]}
        disabled={blocked}
      />
    )
  }
}
