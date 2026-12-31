import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectPopover, type PopoverOptions } from '@kit/core/popover'
function Root(h: Handle<Props<'span'>>) {
  return () => (
    <span
      {...h.props}
      class={[classes.root, h.props.class].join(' ')}
      mix={[
        h.props.mix,
        ref((node, signal) => signal.addEventListener('abort', connectPopover(node as HTMLElement))),
      ]}
    />
  )
}
function Content(h: Handle<Props<'span'> & PopoverOptions>) {
  return () => {
    const { side, align, activation, sideOffset, alignOffset, children, class: cls, ...props } = h.props
    return (
      <span
        {...props}
        class={[classes.content, cls].join(' ')}
        data-kit-popover=""
        role="region"
        popover="auto"
        data-activation={activation}
        data-side={side}
        data-align={align}
        data-side-offset={sideOffset}
        data-align-offset={alignOffset}
      >
        <span data-popover-body="">{children}</span>
      </span>
    )
  }
}
export const Popover = { Root, Content }
