import { Highlight } from '../highlight/highlight'
import { type Handle, type RemixNode, ref } from 'remix/component'
import {
  CommandModel,
  commandClass,
  backLabel,
  badgeVariant,
  classes,
  commandLabel,
  fieldProps,
  rowProps,
  type CommandOptions,
  type CommandItem,
  type Row,
} from '@kit/core/command'
import { Kbd } from '../kbd/kbd'
import { Badge } from '../badge/badge'
export type { CommandItem, CommandOptions, CommandSearch } from '@kit/core/command'
type Props = CommandOptions & {
  class?: string
  className?: string
  renderIcon?: (item: CommandItem) => RemixNode
}
function rootClass(props: Props) {
  return commandClass(props.class ?? props.className)
}
export function Command(h: Handle<Props>) {
  const model = new CommandModel(h.props)
  const mount = ref((node, signal) =>
    signal.addEventListener(
      'abort',
      model.connect(node as HTMLElement, () => {
        void h.update()
      }),
    ),
  )
  return () => {
    const props = h.props
    model.configure(props)
    const view = model.view
    return (
      <div data-command="" class={rootClass(props)} mix={mount}>
        <div data-command-bar="">
          {view.parent && <button type="button" data-command-back="" aria-label={backLabel(props)}></button>}
          <input autocomplete="off" {...fieldProps(props, view)} />
          {view.loading && <span aria-hidden data-command-spinner="" />}
        </div>
        <div
          data-command-list=""
          data-scroll-mode="buttons"
          class={classes.list}
          role="listbox"
          aria-label={commandLabel(props)}
          aria-busy={view.loading}
        >
          {view.rows.map((row, index) => (
            <Option key={row.item.id} row={row} index={index} icon={props.renderIcon?.(row.item)} />
          ))}
        </div>
        <div role="status">{view.message}</div>
      </div>
    )
  }
}
function Option(h: Handle<{ row: Row; index: number; icon: RemixNode }>) {
  return () => {
    const { row, index, icon } = h.props
    const { item, heading, parts } = row
    return (
      <>
        {heading && (
          <div data-command-heading="" role="presentation">
            {heading}
          </div>
        )}
        <div role="option" aria-selected={false} class={classes.row} {...rowProps(item, index)}>
          {icon && (
            <span data-command-icon="" aria-hidden>
              {icon}
            </span>
          )}
          <span data-command-label="">
            <Highlight parts={parts} />
          </span>
          <Metadata item={item} />
        </div>
      </>
    )
  }
}
function Metadata(h: Handle<{ item: CommandItem }>) {
  return () => {
    const { item } = h.props
    return (
      <>
        {item.badge != null && <Badge variant={badgeVariant(item)}>{item.badge}</Badge>}
        {item.detail && <span data-command-detail="">{item.detail}</span>}
        <Shortcut item={item} />
      </>
    )
  }
}
function Shortcut(h: Handle<{ item: CommandItem }>) {
  return () => {
    const { item } = h.props
    return item.shortcut && <Kbd keys={item.shortcut} />
  }
}
