import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectTooltip, type TooltipOptions } from '@kit/core/tooltip'
function Root(h: Handle<Props<'span'>>) {
  return () => (
    <span
      {...h.props}
      class={[classes.root, h.props.class].join(' ')}
      mix={[
        h.props.mix,
        ref((node, signal) => signal.addEventListener('abort', connectTooltip(node as HTMLElement))),
      ]}
    />
  )
}
function Content(h: Handle<Props<'span'> & TooltipOptions>) {
  return () => {
    const { side, align, sideOffset, alignOffset, children, class: cls, ...props } = h.props
    return (
      <span
        {...props}
        class={[classes.content, cls].join(' ')}
        data-kit-tip=""
        role="tooltip"
        popover="manual"
        data-side={side}
        data-align={align}
        data-side-offset={sideOffset}
        data-align-offset={alignOffset}
      >
        <span data-tip-label="">{children}</span>
      </span>
    )
  }
}
export const Tooltip = { Root, Content }
