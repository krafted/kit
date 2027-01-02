import type { Part } from './contracts'

// Native surfaces, child composition and browser events supplement the adapter declarations.
type Spec = [element: string, content?: string, events?: string]
const menu: Record<string, Spec> = {
  Root: ['span', 'A trigger and its menu content.'],
  Trigger: ['button', 'The control that opens the menu.', 'click'],
  Content: ['span', 'Menu items, radio items and separators.', 'toggle'],
  Icon: ['span', 'A decorative leading icon.'],
  Item: ['button', 'An action label and optional icon.', 'click'],
  RadioItem: ['button', 'One choice in a mutually exclusive group.', 'click'],
  Separator: ['span'],
}
const specs: Record<string, Record<string, Spec>> = {
  composer: {
    Root: ['form', 'An optional add-on followed by the message box.', 'submit'],
    Addon: ['div', 'Queue, questionnaire or suggestions above the box.'],
    Box: ['div', 'Attachment strip, input and toolbar.'],
    Input: ['textarea', '', 'input change keydown'],
    Context: ['button'],
    Toolbar: ['div', 'Tools and the primary action.'],
    Action: ['button', 'Optional replacement for the send or stop icon.', 'click'],
  },
  button: { Button: ['button or a', 'Button label or icon.', 'click'] },
  menu,
  'context-menu': { ...menu, Trigger: ['span', 'The right-click or long-press target.', 'contextmenu'] },
  'selection-group': {
    Root: ['div', 'Selectable text and the toolbar.'],
    Toolbar: ['div', 'Actions for the current text selection.'],
    Action: ['button', 'Action label or icon.'],
  },
  crossfade: { Crossfade: ['span', 'The current text. Update it to start a crossfade.'] },
  table: { Table: ['table', 'Native caption, header, body and footer with rows and cells.'] },
  shimmer: { Shimmer: ['span', 'Text or a Truncate child.'] },
  tabs: {
    Root: ['div', 'Tab controls and their panels.'],
    Bar: ['div', 'A list and optional fixed controls.'],
    List: ['div', 'Triggers or items, in display order.'],
    Item: ['div', 'One trigger with optional icon, count, close button and preview.'],
    Trigger: ['button', 'Tab label.', 'click'],
    Badge: ['span', 'Count or short status.'],
    Close: ['button', 'Optional replacement icon.', 'click'],
    Preview: ['div', 'Preview shown on hover or touch.'],
    Content: ['div', 'The panel for the matching trigger.'],
  },
  'turn-trail': {
    Root: ['nav', 'Segments in conversation order.'],
    Segment: ['button', 'Optional preview content. Defaults to the label.', 'click'],
  },
  truncate: { Truncate: ['span', 'The complete, untruncated text.'] },
  field: { Field: ['div', 'Native labels, controls and help text.'] },
  badge: { Badge: ['span', 'Short label or count.'] },
  kbd: { Kbd: ['span'] },
  questionnaire: { Questionnaire: ['div'] },
  queue: {
    Root: ['div', 'Queue items in display order.'],
    Item: ['div', 'Message, thumbnails and actions.'],
    Attachment: ['img'],
  },
  lightbox: {
    Root: ['span', 'Media triggers in gallery order.'],
    Trigger: ['button', 'Thumbnail or launch control.', 'click'],
  },
  highlight: { Highlight: ['span'] },
  slider: { Slider: ['input', '', 'input change'] },
  toggle: { Toggle: ['input', '', 'input change'] },
  'suggestion-menu': { SuggestionMenu: ['div'] },
  glass: { Glass: ['div', 'Content above the glass surface.'] },
  dialog: {
    Root: ['div', 'A trigger and one content panel.'],
    Trigger: ['button', 'Opens the dialog.', 'click'],
    Content: ['dialog', 'Modal contents.', 'cancel close'],
    Title: ['h2', 'Accessible name.'],
    Description: ['p', 'Optional short description.'],
    Close: ['button', 'Dismiss action.', 'click'],
  },
  accordion: {
    Root: ['div', 'A set of disclosures.'],
    Item: ['details', 'Panel contents below the summary.', 'toggle'],
  },
  toolbar: { Root: ['div', 'Groups of controls.'], Group: ['div', 'Related controls.'], Separator: ['span'] },
  popover: {
    Root: ['span', 'A button followed by the popover content.'],
    Content: ['span', 'Interactive content in a glass panel.', 'toggle'],
  },
  tooltip: {
    Root: ['span', 'A focusable trigger followed by the content.'],
    Content: ['span', 'Description, optionally with an icon.'],
  },
  'segmented-control': {
    Root: ['div', 'A group of mutually exclusive items.'],
    Item: ['button', 'Segment label or icon.', 'click'],
  },
  command: { Command: ['div'] },
}
const types: Record<string, string> = {
  react: 'ReactNode',
  solid: 'JSX.Element',
  remix: 'RemixNode',
  vue: 'Slot',
  lit: 'HTML',
  svelte: 'Snippet',
}
const children: Record<string, string> = { vue: '#default', lit: 'children' }
const overrides: Record<string, string> = {
  'kit-turn-segment': 'Segment',
  'kit-segment': 'Item',
  'kit-selection-toolbar': 'Toolbar',
  'kit-selection-action': 'Action',
}
function partKey(name: string, slug: string) {
  if (!name.startsWith('kit-')) return name.split('.').at(-1)!
  return litKey(name, slug)
}
function litKey(name: string, slug: string) {
  const stem = name.replace('kit-menu-', 'kit-context-menu-')
  const tag = slug === 'context-menu' ? stem : name
  return overrides[name] ?? tag.slice(slug.length + 5).replace(/(^|-)(\w)/g, (_, a, b) => b.toUpperCase())
}
function lookup(name: string, slug: string) {
  const options = specs[slug]
  const key = partKey(name, slug)
  const id = key || Object.keys(options)[0]
  if (!options[id]) throw Error('Unknown part ' + name)
  return { id, spec: options[id], index: Object.keys(options).indexOf(id) }
}
const eventNames: Record<string, string> = { keydown: 'KeyDown', contextmenu: 'ContextMenu' }
const eventTypes: Record<string, string> = {
  click: 'MouseEvent',
  submit: 'SubmitEvent',
  keydown: 'KeyboardEvent',
  contextmenu: 'MouseEvent',
  toggle: 'ToggleEvent',
}
function eventName(fw: string, key: string) {
  const suffix = eventNames[key] ?? key[0].toUpperCase() + key.slice(1)
  const bindings: Record<string, string> = {
    lit: '@' + key,
    vue: '@' + key,
    svelte: 'on' + key,
    remix: "mix · on('" + key + "')",
  }
  return bindings[fw] ?? 'on' + suffix
}
function events(fw: string, keys: string | undefined, part: Part) {
  if (!keys) return
  for (const key of keys.split(' ')) listen(fw, key, part)
}
function nativeEvent(fw: string, key: string) {
  if (fw === 'react') return reactEvents[key]
  return eventTypes[key] ?? 'Event'
}
const reactEvents: Record<string, string> = {
  cancel: 'React.SyntheticEvent',
  close: 'React.SyntheticEvent',
  click: 'React.MouseEvent',
  submit: 'React.FormEvent',
  keydown: 'React.KeyboardEvent',
  input: 'React.FormEvent',
  change: 'React.ChangeEvent',
  contextmenu: 'React.MouseEvent',
  toggle: 'React.ToggleEvent',
}
function listen(fw: string, key: string, part: Part) {
  const name = eventName(fw, key)
  if (part.fields.some((f) => f.name === name)) return
  const type = nativeEvent(fw, key)
  part.fields.push({ name, type: '(event: ' + type + ') => void', required: false })
}
export function describe(slug: string, fw: string, part: Part) {
  const { id, spec, index } = lookup(part.name, slug)
  const [element, content, keys] = spec
  if (content) part.fields.unshift({ name: children[fw] ?? 'children', type: types[fw], required: false })
  events(fw, keys, part)
  return { ...part, id, element, content, index }
}
