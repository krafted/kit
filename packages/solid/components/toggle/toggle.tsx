import { splitProps, onMount, onCleanup, type JSX } from 'solid-js'
import { connectToggle, toggleClass, thumbClass, type ToggleSize } from '@kit/core/toggle'
type Props = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'role' | 'children'> & {
  size?: ToggleSize
}
export function Toggle(props: Props) {
  const [local, input] = splitProps(props, ['size', 'class', 'style'])
  function attach(node: HTMLElement) {
    onMount(() => onCleanup(connectToggle(node)))
  }
  return (
    <span
      ref={attach}
      class={[toggleClass, local.class].join(' ')}
      style={local.style}
      data-size={local.size ?? 'md'}
    >
      <input {...input} type="checkbox" role="switch" />
      <span aria-hidden="true" class={thumbClass} />
    </span>
  )
}
