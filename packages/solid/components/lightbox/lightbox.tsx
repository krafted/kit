import { type JSX, onCleanup, onMount, splitProps } from 'solid-js'
import { classes, connectLightbox, trigger, type MediaProps } from '@kit/core/lightbox'
function Root(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  let root!: HTMLSpanElement
  onMount(() => onCleanup(connectLightbox(root)))
  return (
    <span
      role="group"
      {...props}
      class={[classes.root, props.class].join(' ')}
      ref={(el) => {
        root = el
      }}
    />
  )
}
function Trigger(props: JSX.ButtonHTMLAttributes<HTMLButtonElement> & MediaProps) {
  const [media, rest] = splitProps(props, ['src', 'alt', 'kind', 'poster'])
  return (
    <button type="button" {...trigger(media)} {...rest} class={[classes.trigger, props.class].join(' ')} />
  )
}
export const Lightbox = { Root, Trigger }
