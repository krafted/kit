export type Settings = Record<string, string>
export type Syntax = 'react' | 'solid' | 'remix' | 'vue' | 'svelte' | 'lit'
export const js = (code: string) => ({ code })
type Props = Record<string, string | number | boolean | ReturnType<typeof js> | undefined>
const kebab = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
const aliases: Record<string, string> = {
  'SelectionGroup.Toolbar': 'selection-toolbar',
  'SelectionGroup.Action': 'selection-action',
  'SegmentedControl.Item': 'segment',
  'TurnTrail.Segment': 'turn-segment',
}
function custom(name: string) {
  const label = name.replace(/^ContextMenu\.(Content|Item|Icon|Separator)$/, 'Menu.$1')
  return 'kit-' + (aliases[label] ?? kebab(label.replace(/\.Root$/, '').replace('.', '-')))
}
const domEvents: Record<string, string> = {
  onSelect: 'command-select',
  onTurnSelect: 'turn-select',
  onReorder: 'reorder',
  onValueChange: 'value-change',
}
function eventName(tag: string, key: string) {
  if (tag === 'SelectionGroup.Action') return 'selection-action'
  if (tag + '.' + key === 'Questionnaire.onSubmit') return 'answers-submit'
  return domEvent(key)
}
function domEvent(key: string) {
  return domEvents[key] ?? key.slice(2).toLowerCase()
}
function eventProp(lang: Syntax, tag: string, key: string, value: string) {
  if (lang === 'lit') return '@' + eventName(tag, key) + '=${' + value + '}'
  if (lang === 'vue') return vueEvent(tag, key, value)
  return handler(lang, tag, key) + '={' + value + '}'
}
function vueEvent(tag: string, key: string, value: string) {
  if (tag === 'Questionnaire' || key === 'onStop') return ':' + key + '="' + value.replaceAll('"', "'") + '"'
  return '@' + kebab(key.slice(2)) + '="' + value.replaceAll('"', "'") + '"'
}
function handler(lang: Syntax, tag: string, key: string) {
  if (lang !== 'svelte') return key
  if (['Questionnaire', 'SelectionGroup.Action'].includes(tag)) return key
  return nativeEvent(key)
}
function nativeEvent(key: string) {
  return ['onClick', 'onInput', 'onSubmit'].includes(key) ? key.toLowerCase() : key
}
function prefix(key: string) {
  return /^(aria-|data-|d$)/.test(key) ? '' : '.'
}
function expression(lang: Syntax, key: string, value: string) {
  if (lang === 'lit') return prefix(key) + key + '=${' + value + '}'
  if (lang === 'vue') return ':' + key + '="' + value.replaceAll('"', "'") + '"'
  return key + '={' + value + '}'
}
function literal(lang: Syntax, key: string) {
  return lang === 'lit' && key !== 'viewBox' ? kebab(key) : key
}
function staticProp(lang: Syntax, key: string, value: string) {
  if (key === 'style' && ['react', 'solid', 'remix'].includes(lang)) return styleProp(value, lang)
  const name = literal(lang, key)
  return name + '="' + value.replaceAll('"', '&quot;') + '"'
}
export function css(styles: Record<string, string>) {
  return Object.entries(styles)
    .map(([key, value]) => kebab(key) + ':' + value)
    .join(';')
}
function styleProp(value: string, lang: Syntax) {
  const pairs = value.split(';').map((s) =>
    s
      .trim()
      .split(':')
      .map((v) => v.trim()),
  )
  const attrs = pairs.map(([key, v]) => [
    lang === 'solid' ? key : key.replace(/-([a-z])/g, (_, c) => c.toUpperCase()),
    v,
  ])
  return 'style={' + JSON.stringify(Object.fromEntries(attrs)) + '}'
}
function attribute(lang: Syntax, name: string, key: string) {
  if (lang + key === 'reactclass') return 'className'
  if (lang + key === 'litaria-label') return labelKey(name)
  return key
}
function labelKey(name: string) {
  return /^[A-Z]/.test(name) ? 'label' : 'aria-label'
}
function propValue(v: Props[string]) {
  return typeof v === 'object' ? v.code : String(v)
}
function prop(lang: Syntax, tag: string, key: string, v: Props[string]) {
  if (v === undefined) return ''
  if (typeof v === 'string') return staticProp(lang, key, v)
  return dynamic(lang, tag, key, propValue(v))
}
function dynamic(lang: Syntax, tag: string, key: string, value: string) {
  return /^on[A-Z]/.test(key) ? eventProp(lang, tag, key, value) : expression(lang, key, value)
}
export function indent(value: string, n = 2) {
  return value
    .split('\n')
    .map((line) => (line ? ' '.repeat(n) + line : ''))
    .join('\n')
}
function wrap(head: string, body: string, tag: string) {
  if (!body.includes('<') && !body.includes('\n')) return head + '>' + body + '</' + tag + '>'
  return head + '>\n' + indent(body) + '\n</' + tag + '>'
}
function open(tag: string, attrs: string[]) {
  const line = ['<' + tag, ...attrs].join(' ')
  return line.length < 90 ? line : '<' + tag + '\n' + indent(attrs.join('\n')) + '\n'
}
const bindings = {
  react: ['import { useState } from "react"', 'useState'],
  solid: ['import { createSignal } from "solid-js"', 'createSignal'],
}
function variable(lang: Syntax, name: string, initial: string) {
  if (lang === 'vue') return 'const ' + name + ' = ref(' + initial + ')'
  if (lang === 'svelte') return 'let ' + name + ' = $state(' + initial + ')'
  return field(lang, name, initial)
}
function field(lang: Exclude<Syntax, 'vue' | 'svelte'>, name: string, initial: string) {
  if (lang === 'lit') return name + ' = ' + initial
  if (lang === 'remix') return 'let ' + name + ' = ' + initial
  return 'const [' + name + ', ' + setter(name) + '] = ' + bindings[lang][1] + '(' + initial + ')'
}
const setter = (name: string) => 'set' + name[0].toUpperCase() + name.slice(1)
function update(lang: Syntax, name: string, value: string) {
  if (lang === 'lit') return 'this.' + name + ' = ' + value + '; this.requestUpdate()'
  if (lang === 'vue') return name + ' = ' + value
  return assign(lang, name, value)
}
function assign(lang: Syntax, name: string, value: string) {
  if (lang === 'remix') return name + ' = ' + value + '; void handle.update()'
  if (lang === 'svelte') return name + ' = ' + value
  return setter(name) + '(' + value + ')'
}
function runtime(lang: Syntax) {
  if (lang === 'lit') return 'import { html, LitElement } from "lit"'
  if (lang === 'remix') return 'import type { Handle } from "remix/component"'
  return ''
}
function reactive(lang: Syntax) {
  if (lang in bindings) return bindings[lang as keyof typeof bindings][0]
  return lang === 'vue' ? 'import { ref } from "vue"' : ''
}
const join = (...lines: string[]) => lines.filter(Boolean).join('\n')
function jsx(lang: Syntax, header: string, setup: string, body: string) {
  const remix = lang === 'remix'
  const args = remix ? 'handle: Handle' : ''
  const render = remix ? 'return () => (' : 'return ('
  return (
    header +
    '\n\nexport function Example(' +
    args +
    ') {\n' +
    indent(join(setup, render, indent(body), ')')) +
    '\n}'
  )
}
function template(lang: Syntax, header: string, setup: string, body: string) {
  const script = lang === 'vue' ? '<script setup lang="ts">' : '<script lang="ts">'
  const view = lang === 'vue' ? '<template>\n' + indent(body) + '\n</template>' : body
  return script + '\n' + indent(join(header, setup)) + '\n</script>\n\n' + view
}
function lit(header: string, setup: string, body: string) {
  return (
    header +
    '\n\nclass KitExample extends LitElement {\n' +
    indent(
      join(
        'createRenderRoot() { return this }',
        setup,
        'render() {\n  return html`\n' + indent(body, 4) + '\n  `\n}',
      ),
    ) +
    '\n}\n\ncustomElements.define("kit-example", KitExample)'
  )
}
function empty(lang: Syntax, tag: string, children: string[]) {
  if (['img', 'input'].includes(tag)) return true
  return !children.length && !['svelte', 'lit'].includes(lang)
}
function listenerType(key: string) {
  return key === 'onInput' ? '<HTMLElement,"input">' : ''
}
function remixListener(name: string, key: string) {
  return (
    ['form', 'fieldset', 'input', 'button', 'Composer.Input', 'Tabs.Close'].includes(name) &&
    key.startsWith('on')
  )
}
export class Example {
  imports = new Set<string>()
  data: string[] = []
  setup: string[] = []
  constructor(
    public lang: Syntax,
    public options: Settings,
  ) {}
  component(name: string) {
    const path = '"@/components/' + kebab(name) + '/' + kebab(name) + '"'
    this.imports.add(this.lang === 'lit' ? 'import ' + path : 'import { ' + name + ' } from ' + path)
  }
  tagName(name: string) {
    if (!/^[A-Z]/.test(name)) return name
    this.component(name.split('.')[0])
    return this.lang === 'lit' ? custom(name) : name
  }
  attr(name: string, key: string, v: Props[string]) {
    if (this.lang === 'remix' && remixListener(name, key)) {
      this.imports.add('import { on } from "remix/component"')
      return 'mix={on' + listenerType(key) + '("' + key.slice(2).toLowerCase() + '", ' + propValue(v) + ')}'
    }
    return prop(this.lang, name, attribute(this.lang, name, key), v)
  }
  tag = (name: string, props: Props = {}, ...children: string[]) => {
    const tag = this.tagName(name)
    const attrs = Object.entries(props)
      .map(([key, v]) => this.attr(name, key, v))
      .filter(Boolean)
    const head = open(tag, attrs)
    if (empty(this.lang, tag, children)) return head + ' />'
    return wrap(head, children.join('\n'), tag)
  }
  text = (code: string) => {
    if (this.lang === 'lit') return '${' + code + '}'
    return this.lang === 'vue' ? '{{ ' + code + ' }}' : '{' + code + '}'
  }
  state(name: string, initial: string) {
    const lang = this.lang
    const read = lang === 'solid' ? name + '()' : name
    const value = lang === 'lit' ? 'this.' + name : read
    this.setup.push(variable(lang, name, initial))
    return { value, read: value, set: (v: string) => update(lang, name, v) }
  }
  header() {
    return join(
      runtime(this.lang),
      this.setup.length ? reactive(this.lang) : '',
      [...this.imports].join('\n'),
      ...this.data,
    )
  }
  file(body: string) {
    const header = this.header()
    const setup = this.setup.join('\n')
    if (this.lang === 'lit') return lit(header, setup, body)
    if (['vue', 'svelte'].includes(this.lang)) return template(this.lang, header, setup, body)
    return jsx(this.lang, header, setup, body)
  }
}
