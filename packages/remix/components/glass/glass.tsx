import { glassClass, connectGlass } from '@kit/core/glass'
import { ref, type Handle, type Props } from 'remix/component'
export function Glass(handle: Handle<Props<'div'>>) {
  return () => (
    <div
      {...handle.props}
      mix={[handle.props.mix, ref((el, s) => s.addEventListener('abort', connectGlass(el as HTMLElement)))]}
      class={[glassClass, handle.props.class].join(' ')}
    />
  )
}
