import { createEffect, createSignal, onMount, onCleanup, type JSX } from 'solid-js'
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
type Props = CommandOptions & { class?: string; renderIcon?: (item: CommandItem) => JSX.Element }
export function Command(props: Props) {
  const model = new CommandModel({ ...props })
  const [view, set] = createSignal(model.view)
  let root!: HTMLDivElement
  onMount(() => onCleanup(model.connect(root, () => set(model.view))))
  createEffect(() => model.configure({ ...props }))
  return (
    <div
      data-command=""
      class={commandClass(props.class)}
      ref={(el) => {
        root = el
      }}
    >
      <div data-command-bar="">
        {view().parent && (
          <button type="button" data-command-back="" aria-label={backLabel(props)}>
            ←
          </button>
        )}
        <input autocomplete="off" {...fieldProps(props, view())} />
        {view().loading && <span aria-hidden data-command-spinner="" />}
      </div>
      <div
        data-command-list=""
        data-scroll-mode="buttons"
        class={classes.list}
        role="listbox"
        aria-label={commandLabel(props)}
        aria-busy={view().loading}
      >
        {view().rows.map((row, index) => (
          <Option row={row} index={index} icon={props.renderIcon?.(row.item)} />
        ))}
      </div>
      <div role="status">{view().message}</div>
    </div>
  )
}
function Option({ row, index, icon }: { row: Row; index: number; icon: JSX.Element }) {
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
          {parts.map((part) => (part.match ? <mark>{part.text}</mark> : part.text))}
        </span>
        <Metadata item={item} />
      </div>
    </>
  )
}
function Metadata({ item }: { item: CommandItem }) {
  return (
    <>
      {item.badge != null && <Badge variant={badgeVariant(item)}>{item.badge}</Badge>}
      {item.detail && <span data-command-detail="">{item.detail}</span>}
      <Shortcut item={item} />
    </>
  )
}

function Shortcut({ item }: { item: CommandItem }) {
  return item.shortcut && <Kbd keys={item.shortcut} />
}
