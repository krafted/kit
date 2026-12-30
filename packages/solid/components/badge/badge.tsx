import { splitProps, type JSX } from 'solid-js'
import { badgeVariants, type BadgeOptions } from '@kit/core/badge'
export function Badge(props: JSX.HTMLAttributes<HTMLSpanElement> & BadgeOptions) {
  const [local, rest] = splitProps(props, ['variant', 'class'])
  return <span {...rest} class={badgeVariants(local) + ' ' + (local.class ?? '')} />
}
