import { type Handle, type Props } from 'remix/component'
import { badgeVariants, type BadgeOptions } from '@kit/core/badge'
export function Badge(h: Handle<Props<'span'> & BadgeOptions>) {
  return () => {
    const { variant, class: cls, ...rest } = h.props
    return <span {...rest} class={[badgeVariants({ variant }), cls].join(' ')} />
  }
}
