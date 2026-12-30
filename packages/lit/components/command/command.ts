import { html, nothing } from 'lit'
import { LightElement, define } from '../../lib/element'
import { ifDefined } from 'lit/directives/if-defined.js'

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
import '../kbd/kbd'
import '../badge/badge'
export type { CommandOptions, CommandItem, CommandSearch } from '@kit/core/command'
export class KitCommand extends LightElement {
  static properties = {
    items: { attribute: false },
    search: { attribute: false },
    renderIcon: { attribute: false },
    placeholder: {},
    emptyText: { attribute: 'empty-text' },
    errorText: { attribute: 'error-text' },
    backLabel: { attribute: 'back-label' },
  }
  declare items: CommandOptions['items']
  declare search: CommandOptions['search']
  declare renderIcon?: (item: CommandItem) => unknown
  declare placeholder?: string
  declare emptyText?: string
  declare errorText?: string
  declare backLabel?: string
  private model?: CommandModel
  constructor() {
    super()
    this.items = []
  }
  protected connect() {
    return this.model!.connect(this, () => this.requestUpdate())
  }
  protected firstUpdated() {
    this.classes(commandClass())
    this.style.display ||= 'block'
    this.setAttribute('data-command', '')
  }
  private getModel(props: CommandOptions) {
    return (this.model ??= new CommandModel(props))
  }
  protected render() {
    const props: CommandOptions = {
      items: this.items,
      search: this.search,
      label: this.label,
      placeholder: this.placeholder,
      emptyText: this.emptyText,
      errorText: this.errorText,
      backLabel: this.backLabel,
      onSelect: (item) => this.emit('command-select', item),
      onDismiss: () => this.emit('dismiss'),
    }
    const model = this.getModel(props)
    model.configure(props)
    const view = model.view
    const input = fieldProps(props, view)
    return html`
      <div data-command-bar>
        ${view.parent ? html`<button type="button" data-command-back aria-label=${backLabel(props)}></button>` : nothing}
        <input
          role="combobox"
          autocomplete="off"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-label=${input['aria-label']}
          placeholder=${input.placeholder}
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
        ${view.rows.map((row, i) => option(row, i, this.renderIcon?.(row.item)))}
      </div>
      <div role="status">${view.message}</div>
    `
  }
}
define('kit-command', KitCommand)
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
  return html`${item.badge != null ? html`<kit-badge variant=${badgeVariant(item)}>${item.badge}</kit-badge>` : nothing}
  ${item.detail ? html`<span data-command-detail>${item.detail}</span>` : nothing} ${keys(item)}`
}
function keys(item: CommandItem) {
  if (item.shortcut) return html`<kit-kbd .keys=${item.shortcut}></kit-kbd>`
}

declare global {
  interface HTMLElementTagNameMap {
    'kit-command': KitCommand
  }
}
