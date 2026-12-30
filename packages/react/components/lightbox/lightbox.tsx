'use client'
import { type ComponentProps } from 'react'
import { classes, connectLightbox, trigger, type MediaProps } from '@kit/core/lightbox'
function Root({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span role="group" {...props} className={[classes.root, className].join(' ')} ref={connectLightbox} />
  )
}
function Trigger({ src, alt, kind, poster, className, ...props }: ComponentProps<'button'> & MediaProps) {
  return (
    <button
      type="button"
      {...trigger({ src, alt, kind, poster })}
      {...props}
      className={[classes.trigger, className].join(' ')}
    />
  )
}
export const Lightbox = { Root, Trigger }
