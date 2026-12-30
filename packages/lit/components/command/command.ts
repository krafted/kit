import { html, nothing } from 'lit'
import { ref } from 'lit/directives/ref.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { AsyncDirective, directive } from 'lit/async-directive.js'
import {
  CommandModel,
  classes,
  commandClass,
  commandLabel,
  fieldProps,
  rowProps,
  backLabel,
  badgeVariant,
  type CommandOptions,
  type CommandItem,
  type Row,
} from '@kit/core/command'
import { Kbd } from '../kbd/kbd'
import { Badge } from '../badge/badge'
export type { CommandOptions, CommandItem, CommandSearch } from '@kit/core/command'
type Props = CommandOptions & { className?: string; renderIcon?: (item: CommandItem) => unknown }
class Palette extends AsyncDirective {
  private model!: CommandModel
  private options!: Props
  private release?: () => void
  private attach = (root?: Element) => {
    this.release?.()
    if (root) this.release = this.model.connect(root as HTMLElement, () => this.refresh())
  }
  private refresh() {
    queueMicrotask(() => {
      if (this.isConnected) this.setValue(this.template())
    })
  }
  render(options: Props) {
    this.options = options
    this.model ??= new CommandModel(options)
    this.model.configure(options)
    return this.template()
  }
  private template() {
    const props = this.options
    const view = this.model.view
    const input = fieldProps(props, view)
    return html`<div ${ref(this.attach)} data-command class=${commandClass(props.className)}>
      <div data-command-bar>
        ${view.parent ? html`<button type="button" data-command-back aria-label=${backLabel(props)}>←</button>` : nothing}
        <input
          role="combobox"
          autocomplete="off"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-label=${input['aria-label']}
          placeholder="${input.placeholder}/"
        />
        ${view.loading ? html`<span data-command-spinner aria-hidden="true"></span>` : nothing}
      </div>
      <div
        data-command-list
        data-scroll-mode="buttons"
        class=${classes.list}
        role="listbox"
        aria-label=${commandLabel(props)}
        aria-busy=${view.loading}
      >
        ${view.rows.map((row, i) => option(row, i, props.renderIcon?.(row.item)))}
      </div>
      <div role="status">${view.message}</div>
    </div>`
  }
}
export const Command = directive(Palette)
function option({ heading, item, parts }: Row, index: number, icon: unknown) {
  const attrs = rowProps(item, index)
  return html`${heading ? html`<div data-command-heading role="presentation">${heading}</div>` : nothing}
    <div
      role="option"
      aria-selected="false"
      class=${classes.row}
      data-command-index=${index}
      aria-disabled=${attrs['aria-disabled']}
      data-danger=${ifDefined(attrs['data-danger'])}
      data-submenu=${ifDefined(attrs['data-submenu'])}
    >
      ${icon ? html`<span data-command-icon aria-hidden="true">${icon}</span>` : nothing}
      <span data-command-label>${parts.map(highlight)}</span>${metadata(item)}
    </div>`
}
function highlight(part: { text: string; match: boolean }) {
  return part.match ? html`<mark>${part.text}</mark>` : part.text
}
function metadata(item: CommandItem) {
  return html`${item.badge != null ? Badge({ variant: badgeVariant(item) }, item.badge) : nothing}
  ${item.detail ? html`<span data-command-detail>${item.detail}</span>` : nothing} ${keys(item)}`
}
function keys(item: CommandItem) {
  if (item.shortcut) return Kbd({ keys: item.shortcut })
}
