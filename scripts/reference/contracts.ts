export type Field = { name: string; type: string; required: boolean }
export type Part = { name: string; fields: Field[] }
export type Catalog = Record<string, Record<string, Part[]>>
const aliases: Record<string, string> = {
  SliderSize: '"sm" | "md" | "lg"',
  ToggleSize: '"sm" | "md" | "lg"',
  Side: '"top" | "right" | "bottom" | "left"',
  Align: '"start" | "center" | "end"',
  ActionHandler: '(text: string) => void',
  OrderChange: '(order: string[]) => void',
  CommandSearch: '(query: string, signal: AbortSignal) => Promise<readonly CommandItem[]>',
}
function clean(type: string) {
  const text = type.replace(/import\("[^"]+"\)\./g, '').replace(/^\((.*)\)$/, '$1')
  return aliases[text] ?? text
}
function optional(name: string, type: string): Field {
  return { name, type, required: false }
}
function add(part: Part, name: string, type: string) {
  if (!part.fields.some((f) => f.name === name)) part.fields.push(optional(name, type))
}
const vue: Record<string, Record<string, string>> = {
  'Tabs.Root': { '@value-change': '(value: string) => void', '@order-change': '(order: string[]) => void' },
  'SegmentedControl.Root': { '@value-change': '(value: string) => void' },
  'TurnTrail.Root': { '@turn-select': '(value: string) => void' },
  'SelectionGroup.Action': { '@click': '(text: string) => void' },
  'Queue.Root': { '@reorder': '(from: number, to: number) => void' },
  Slider: { '@update:modelValue': '(value: number) => void' },
  Toggle: { '@update:modelValue': '(checked: boolean) => void' },
  Command: { '#icon': '{ item: CommandItem }' },
}
const lit: Record<string, Record<string, string>> = {
  'kit-composer': { '@stop': 'CustomEvent<void>' },
  'kit-tabs': { '@value-change': 'CustomEvent<string>', '@order-change': 'CustomEvent<string[]>' },
  'kit-segmented-control': { '@value-change': 'CustomEvent<string>' },
  'kit-turn-trail': { '@turn-select': 'CustomEvent<string>' },
  'kit-selection-action': { '@selection-action': 'CustomEvent<string>' },
  'kit-queue': { '@reorder': 'CustomEvent<{ from: number, to: number }>' },
  'kit-command': { '@command-select': 'CustomEvent<CommandItem>', '@dismiss': 'CustomEvent<void>' },
  'kit-questionnaire': {
    '@answers-submit': 'CustomEvent<Answers>',
    '@page-change': 'CustomEvent<number>',
    '@dismiss': 'CustomEvent<void>',
  },
  'kit-slider': { value: 'number' },
  'kit-toggle': { checked: 'boolean' },
}
function extrasFor(fw: string, p: Part) {
  const events: Record<string, typeof vue> = { vue, lit }
  const extras = (events[fw] ?? {})[p.name] ?? {}
  Object.entries(extras).forEach(([key, type]) => add(p, key, type))
}
function supplements(fw: string, p: Part) {
  extrasFor(fw, p)
  if (fw === 'lit') litMethods(p)
  if (fw !== 'svelte') return
  svelte(p)
}
function svelte(p: Part) {
  if (p.name.endsWith('.RadioItem')) add(p, 'intent', '"default" | "destructive"')
}
function litMethods(p: Part) {
  const button = ['kit-button', 'kit-menu-trigger', 'kit-selection-action'].includes(p.name)
  if (button) add(p, 'click()', '() => void')
  if (
    [
      'kit-composer-input',
      'kit-slider',
      'kit-toggle',
      'kit-button',
      'kit-menu-trigger',
      'kit-selection-action',
    ].includes(p.name)
  )
    add(p, 'focus()', '(options?: FocusOptions) => void')
}
const native: Record<string, Record<string, string>> = {
  Button: {
    type: '"button" | "submit" | "reset"',
    name: 'string',
    value: 'string',
    target: 'string',
    rel: 'string',
  },
  'Composer.Input': {
    name: 'string',
    placeholder: 'string',
    value: 'string',
    disabled: 'boolean',
    readonly: 'boolean',
    required: 'boolean',
  },
  Slider: {
    min: 'number',
    max: 'number',
    step: 'number | "any"',
    value: 'number',
    name: 'string',
    disabled: 'boolean',
    'aria-valuetext': 'string',
  },
  Toggle: { checked: 'boolean', disabled: 'boolean', required: 'boolean', name: 'string', value: 'string' },
}
function nativeFields(fw: string, p: Part) {
  if (fw === 'lit') return
  addNative(p)
  accessibility(fw, p)
  if (fw === 'react') react(p)
}
function addNative(p: Part) {
  const props = native[p.name] ?? {}
  Object.entries(props).forEach(([key, type]) => add(p, key, type))
  if (
    /^(Menu|ContextMenu)\.(Radio)?Item$|^Tabs\.(Trigger|Close)$|^TurnTrail.Segment$|^Lightbox.Trigger$|^Composer.Action$|^SegmentedControl.Item$/.test(
      p.name,
    )
  )
    add(p, 'disabled', 'boolean')
}
function react(p: Part) {
  if (p.name === 'Slider') add(p, 'defaultValue', 'number')
  if (p.name === 'Toggle') add(p, 'defaultChecked', 'boolean')
  reactText(p)
}
function reactText(p: Part) {
  if (p.name !== 'Composer.Input') return
  add(p, 'defaultValue', 'string')
  p.fields.find((f) => f.name === 'readonly')!.name = 'readOnly'
}
function tidy(p: Part) {
  p.fields = p.fields.filter((f) => f.type !== 'undefined')
  p.fields.forEach(normalize)
}
function normalize(f: Field) {
  f.type = clean(f.type)
  if (f.name === 'value') f.type = 'string'
  if (f.name === 'href') f.required = false
}
export function complete(data: Catalog) {
  const menu = data.menu
  data['context-menu'].lit.push(
    ...menu.lit
      .filter((p) => !['kit-menu', 'kit-menu-trigger'].includes(p.name))
      .map((p) => structuredClone(p)),
  )
  data['context-menu'].svelte.push(
    ...menu.svelte
      .filter((p) => p.name !== 'Menu.Trigger')
      .map((p) => ({ ...structuredClone(p), name: 'Context' + p.name })),
  )
  for (const group of Object.values(data))
    for (const [fw, parts] of Object.entries(group)) completeParts(fw, parts)
}
function completeParts(fw: string, parts: Part[]) {
  for (const part of parts) {
    tidy(part)
    supplements(fw, part)
    nativeFields(fw, part)
  }
}

const namedControls = [
  'Button',
  'Composer.Root',
  'Composer.Action',
  'Composer.Input',
  'Slider',
  'Toggle',
  'Tabs.Close',
  'Menu.Content',
  'Menu.Trigger',
  'ContextMenu.Content',
  'ContextMenu.Trigger',
  'Lightbox.Root',
  'SegmentedControl.Root',
  'SelectionGroup.Toolbar',
  'Queue.Root',
]
function accessibility(fw: string, p: Part) {
  if (namedControls.includes(p.name)) add(p, 'aria-label', 'string')
  if (p.name === 'Tabs.List') listLabels(fw, p)
}
function listLabels(fw: string, p: Part) {
  if (fw === 'vue') return
  for (const attr of ['aria-label', 'aria-labelledby', 'aria-describedby']) add(p, attr, 'string')
}
