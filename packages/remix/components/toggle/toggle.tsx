import { ref, type Handle, type Props } from 'remix/component'
import { connectToggle, toggleClass, thumbClass, type ToggleSize } from '@kit/core/toggle'
type ToggleProps = Omit<Props<'input'>, 'type' | 'size' | 'role' | 'children'> & { size?: ToggleSize }
export function Toggle(h: Handle<ToggleProps>) {
  const attach = ref((node, signal) => signal.addEventListener('abort', connectToggle(node as HTMLElement)))
  return () => {
    const { size = 'md', class: cls, style, ...input } = h.props
    return (
      <span mix={[attach]} class={[toggleClass, cls].join(' ')} style={style} data-size={size}>
        <input {...input} type="checkbox" role="switch" />
        <span aria-hidden="true" class={thumbClass} />
      </span>
    )
  }
}
