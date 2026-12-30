import { glassClass, connectGlass } from '@kit/core/glass'
import { onMount, onCleanup, type JSX } from 'solid-js'
export function Glass(props: JSX.HTMLAttributes<HTMLDivElement>) {
  let node!: HTMLDivElement
  onMount(() => onCleanup(connectGlass(node)))
  return (
    <div
      {...props}
      ref={(el) => {
        node = el
      }}
      class={[glassClass, props.class].join(' ')}
    />
  )
}
