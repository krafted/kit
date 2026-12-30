import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectLightbox, trigger, type MediaProps } from '@kit/core/lightbox'
function Root(h: Handle<Props<'span'>>) {
  const attach = ref((node, signal) => signal.addEventListener('abort', connectLightbox(node as HTMLElement)))
  return () => (
    <span
      role="group"
      {...h.props}
      class={[classes.root, h.props.class].join(' ')}
      mix={[h.props.mix, attach]}
    />
  )
}
function Trigger(h: Handle<Props<'button'> & MediaProps>) {
  return () => {
    const { src, alt, kind, poster, ...props } = h.props
    return (
      <button
        type="button"
        {...trigger({ src, alt, kind, poster })}
        {...props}
        class={[classes.trigger, props.class].join(' ')}
      />
    )
  }
}
export const Lightbox = { Root, Trigger }
