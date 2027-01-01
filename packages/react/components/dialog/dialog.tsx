'use client'
import { useRef, useLayoutEffect, type ComponentPropsWithoutRef } from 'react'
import { classes, connectDialog, type DialogOptions, dialogAttrs } from '@kit/core/dialog'
function Root({
  size,
  presentation,
  material,
  scaleSheet,
  scaleBackground,
  closeOnOutsideClick,
  children,
  className,
  ...rest
}: ComponentPropsWithoutRef<'div'> & DialogOptions) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => connectDialog(ref.current!), [])
  return (
    <div
      {...rest}
      {...dialogAttrs({ size, presentation, material, scaleSheet, scaleBackground, closeOnOutsideClick })}
      ref={ref}
      className={[classes.root, className].join(' ')}
    >
      {children}
    </div>
  )
}
function Trigger({ children, ...rest }: ComponentPropsWithoutRef<'button'>) {
  return (
    <button {...rest} type="button" aria-haspopup="dialog" data-dialog-trigger="">
      {children}
    </button>
  )
}
function Content({ children, ...rest }: ComponentPropsWithoutRef<'dialog'>) {
  return (
    <dialog {...rest} data-dialog-content="">
      <div data-dialog-grip="" aria-hidden="true"></div>
      <div data-dialog-edge="" aria-hidden="true"></div>
      {children}
    </dialog>
  )
}
function Title({ children, ...rest }: ComponentPropsWithoutRef<'h2'>) {
  return (
    <h2 {...rest} data-dialog-title="">
      {children}
    </h2>
  )
}
function Description({ children, ...rest }: ComponentPropsWithoutRef<'p'>) {
  return (
    <p {...rest} data-dialog-description="">
      {children}
    </p>
  )
}
function Close({ children, ...rest }: ComponentPropsWithoutRef<'button'>) {
  return (
    <button {...rest} type="button" data-dialog-close="">
      {children}
    </button>
  )
}
export const Dialog = { Root, Trigger, Content, Title, Description, Close }
