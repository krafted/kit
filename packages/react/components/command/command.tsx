'use client'
import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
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
type Props = CommandOptions & { className?: string; renderIcon?: (item: CommandItem) => ReactNode }
export function Command(props: Props) {
  const [model] = useState(() => new CommandModel(props))
  const [view, set] = useState(model.view)
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => model.connect(root.current!, () => set(model.view)), [model])
  useLayoutEffect(() => model.configure(props))
  return (
    <div data-command="" className={commandClass(props.className)} ref={root}>
      <div data-command-bar="">
        {view.parent && (
          <button type="button" data-command-back="" aria-label={backLabel(props)}>
            ←
          </button>
        )}
        <input autoComplete="off" {...fieldProps(props, view)} />
        {view.loading && <span aria-hidden data-command-spinner="" />}
      </div>
      <div
        data-command-list=""
        data-scroll-mode="buttons"
        className={classes.list}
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
function Option({ row, index, icon }: { row: Row; index: number; icon: ReactNode }) {
  const { item, heading, parts } = row
  return (
    <>
      {heading && (
        <div data-command-heading="" role="presentation">
          {heading}
        </div>
      )}
      <div role="option" aria-selected={false} className={classes.row} {...rowProps(item, index)}>
        {icon && (
          <span data-command-icon="" aria-hidden>
            {icon}
          </span>
        )}
        <span data-command-label="">
          {parts.map((part, i) =>
            part.match ? <mark key={i}>{part.text}</mark> : <Fragment key={i}>{part.text}</Fragment>,
          )}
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
