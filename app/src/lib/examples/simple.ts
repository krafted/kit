import { Example, js } from './native'
import { projects } from './projects'
import { words } from '../use-shimmer-word'
import { gallery } from './gallery'
import { primitiveExample } from '../primitives'
import { frameworks } from '../frameworks'

function button(e: Example) {
  const { Variant: variant, Size: size, Shape: shape, State } = e.options
  const sent = e.state('sent', 'false')
  const label = js(sent.value + ' ? "Sent" : "Send"')
  const path = js(sent.value + ' ? "M4 12l5 5L20 6" : "M3 3l18 9-18 9 4-9z M7 12h14"')
  const icon = e.tag(
    'svg',
    {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'aria-hidden': 'true',
    },
    e.tag('path', { d: path }),
  )
  const text = ['rectangle', 'pill'].includes(shape) ? e.text(label.code) : ''
  return e.tag(
    'Button',
    {
      material: e.options.Material,
      variant,
      size,
      shape,
      disabled: State === 'disabled',
      loading: State === 'loading',
      'aria-label': label,
      onClick: js('() => { ' + sent.set('!' + sent.read) + ' }'),
    },
    icon,
    text,
  )
}
const menus = {
  context: {
    group: 'ContextMenu',
    labels: ['Rename', 'Duplicate', 'Delete'],
    trigger: 'Projects',
    initial: 'Right-click or long-press',
  },
  short: { group: 'Menu', labels: ['Copy', 'Duplicate', 'Delete'], trigger: 'Actions', initial: '' },
  long: { group: 'Menu', labels: projects, trigger: 'Projects', initial: '' },
}
function menu(e: Example, type = e.options.List === 'long' ? ('long' as const) : ('short' as const)) {
  return menuExample(e, type)
}
function menuExample(e: Example, type: keyof typeof menus) {
  const { tag: t } = e
  const { group, labels, trigger, initial } = menus[type]
  const message = e.state('message', JSON.stringify(initial))
  const status = t('span', { role: 'status' }, e.text(message.value))
  const children = labels.map((label) =>
    t(
      group + '.Item',
      {
        intent: label === 'Delete' ? 'destructive' : undefined,
        onClick: js('() => { ' + message.set("'" + label + " selected'") + ' }'),
      },
      label,
    ),
  )
  if (type !== 'long') children.splice(2, 0, t(group + '.Separator'))
  const control =
    type === 'context'
      ? t(group + '.Trigger', {}, t('strong', {}, trigger), status)
      : t(group + '.Trigger', { variant: 'outline' }, trigger)
  const root = t(group + '.Root', {}, control, t(group + '.Content', {}, ...children))
  return menuRoot(e, type, root, status)
}
function menuRoot(e: Example, type: string, root: string, status: string) {
  return type === 'context' ? root : e.tag('div', {}, root, status)
}
function slider(e: Example) {
  return e.tag('Slider', {
    tooltip: e.options.Tooltip !== 'off',
    variant: e.options.Variant,
    'aria-label': 'Playback position',
    size: e.options.Size,
    stops: e.options.Stops === 'off' ? undefined : js('[20, 40, 60, 80]'),
    disabled: e.options.State === 'disabled',
  })
}
function toggle(e: Example) {
  const checked = e.lang === 'react' ? 'defaultChecked' : 'checked'
  return e.tag(
    'label',
    {},
    'Notifications ',
    e.tag('Toggle', {
      name: 'alerts',
      size: e.options.Size ?? 'md',
      [checked]: true,
      disabled: e.options.State === 'disabled',
    }),
  )
}
function tooltip(e: Example) {
  const { tag: t, options: o } = e
  const triggers = ['Like', 'Love', 'Celebrate', 'Insightful', 'Funny'].map((label, i) =>
    t(
      'Tooltip.Root',
      {},
      t(
        'Button',
        { variant: 'ghost', shape: 'circle', 'aria-label': label },
        ['👍', '♥', '🎉', '💡', '☺'][i],
      ),
      t('Tooltip.Content', { side: o.Side ?? 'top', align: o.Align ?? 'center' }, label),
    ),
  )
  return t('div', {}, ...triggers)
}
function table(e: Example) {
  const fw = frameworks.find((f) => f.id === e.lang)!
  const [, example] = primitiveExample('table', fw)
  const settings = ' density="' + e.options.Density + '" highlight="' + e.options.Highlight + '"'
  e.component('Table')
  const start = example.indexOf('<Table')
  const body = example.slice(start, example.lastIndexOf('</Table>') + 8).trim()
  if (e.lang === 'lit')
    return example
      .slice(example.indexOf('<kit-table>'), example.lastIndexOf('</kit-table>') + 12)
      .replace('<kit-table>', '<kit-table' + settings + '>')
  return body.replace('<Table ', '<Table' + settings + ' ')
}
function crossfade(e: Example, value: string) {
  if (e.lang === 'lit') return e.tag('Crossfade', { role: 'status', text: js(value) })
  return e.tag('Crossfade', { role: 'status' }, e.text(value))
}
function status(e: Example) {
  const step = e.state('step', '1')
  e.data.push('const labels = ["Draft", "In review", "Published"]')
  return e.tag(
    'Button',
    {
      variant: 'outline',
      shape: 'pill',
      onClick: js('() => { ' + step.set('(' + step.read + ' + 1) % labels.length') + ' }'),
    },
    crossfade(e, 'labels[' + step.value + ']'),
    '↻',
  )
}
const timers: Record<string, [string, string]> = {
  react: [
    'import { useEffect } from "react"',
    'useEffect(() => { const timer = setInterval(next, 3000); return () => clearInterval(timer) }, [])',
  ],
  solid: [
    'import { onCleanup, onMount } from "solid-js"',
    'onMount(() => { const timer = setInterval(next, 3000); onCleanup(() => clearInterval(timer)) })',
  ],
  vue: [
    'import { onMounted, onUnmounted } from "vue"',
    'let timer: ReturnType<typeof setInterval>\nonMounted(() => { timer = setInterval(next, 3000) })\nonUnmounted(() => clearInterval(timer))',
  ],
  svelte: [
    'import { onMount } from "svelte"',
    'onMount(() => { const timer = setInterval(next, 3000); return () => clearInterval(timer) })',
  ],
  remix: [
    '',
    'const timer = setInterval(next, 3000)\nhandle.signal.addEventListener("abort", () => clearInterval(timer))',
  ],
  lit: [
    '',
    'timer?: ReturnType<typeof setInterval>\nconnectedCallback() { super.connectedCallback(); this.timer = setInterval(this.next, 3000) }\ndisconnectedCallback() { clearInterval(this.timer); super.disconnectedCallback() }',
  ],
}
function declaration(e: Example) {
  return e.lang === 'lit' ? '' : 'const '
}
function advance(e: Example, fallback: string) {
  if (e.lang === 'vue') return 'index.value = (index.value + 1) % words.length'
  return e.lang === 'react' ? 'setIndex(i => (i + 1) % words.length)' : fallback
}
function shimmer(e: Example) {
  const index = e.state('index', '0')
  const [imports, timer] = timers[e.lang]
  if (imports) e.imports.add(imports)
  e.data.push('const words = ' + JSON.stringify(words))
  const change = advance(e, index.set('(' + index.read + ' + 1) % words.length'))
  e.setup.push(declaration(e) + 'next = () => { ' + change + ' }', timer)
  const speed = e.options.Paused === 'true' ? 0 : parseInt(e.options.Speed)
  return e.tag('Shimmer', { speed }, crossfade(e, 'words[' + index.value + '] + "…"'))
}
function kbd({ tag: t }: Example) {
  return t(
    'div',
    {},
    ...['Search', 'Save', 'Undo'].map((label, i) =>
      t('span', {}, label + ' ', t('Kbd', { keys: js('["Command", "' + 'KSZ'[i] + '"]') })),
    ),
  )
}
function lightbox({ tag: t }: Example) {
  return t(
    'Lightbox.Root',
    { 'aria-label': 'Nature gallery' },
    ...gallery.map(({ src, kind, alt }) => {
      const url = 'https://kit.krafted.dev' + src
      const thumb =
        kind === 'video'
          ? t('video', { src: url, width: '80', muted: true })
          : t('img', { src: url, width: '80', alt: '' })
      return t('Lightbox.Trigger', { src: url, kind, alt }, thumb)
    }),
  )
}
function segmented({ tag: t, options }: Example) {
  return t(
    'SegmentedControl.Root',
    { 'aria-label': 'View', defaultValue: 'list', material: options.Material ?? 'flat' },
    ...['List', 'Grid', 'Board'].map((label) =>
      t('SegmentedControl.Item', { value: label.toLowerCase() }, label),
    ),
  )
}
function highlight(e: Example) {
  const query = e.state('query', JSON.stringify(e.options.Query ?? 'prj').replaceAll('<', '\\u003c'))
  const change =
    e.lang === 'react'
      ? 'event => { ' + query.set('event.currentTarget.value') + ' }'
      : '(event: Event) => { ' + query.set('(event.target as HTMLInputElement).value') + ' }'
  return e.tag(
    'div',
    { style: 'display:grid;gap:16px;text-align:center;width:min(236px, 100%)' },
    e.tag(
      'Field',
      {},
      e.tag(
        'label',
        { style: 'position:relative' },
        e.tag(
          'svg',
          {
            width: '15',
            height: '15',
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            'aria-hidden': 'true',
            style:
              'position:absolute;inset-inline-start:12px;top:50%;translate:0 -50%;color:var(--muted-foreground);pointer-events:none;stroke-width:2;stroke-linecap:round',
          },
          e.tag('circle', { cx: '11', cy: '11', r: '8' }),
          e.tag('path', { d: 'm21 21-4.35-4.35' }),
        ),
        e.tag('input', {
          style: 'padding-inline-start:35px',
          placeholder: 'Search…',
          type: 'search',
          'aria-label': 'Highlight characters',
          value: js(query.value),
          onInput: js(change),
        }),
      ),
    ),
    e.tag('Highlight', { text: 'Project notes', query: js(query.value) }),
  )
}
function truncate({ tag: t, options: o }: Example) {
  return t(
    'div',
    { style: 'max-width: 300px' },
    t(
      'Truncate',
      { variant: o.Variant ?? 'fade', position: o.Position ?? 'end' },
      '~/Projects/Atlas/design/illustrations/landscapes/mountain-lake-at-sunset.jpg',
    ),
  )
}
function badge({ tag: t }: Example) {
  return t(
    'div',
    {},
    t('Badge', {}, '24'),
    t('Badge', { variant: 'accent' }, 'Current'),
    t('Badge', { variant: 'outline' }, 'Beta'),
  )
}
function glass({ tag: t }: Example) {
  return t(
    'div',
    { style: 'padding: 60px; background: linear-gradient(140deg, #567eb9, #777)' },
    t('Glass', { style: 'padding: 16px; border-radius: 24px' }, 'Glass'),
  )
}
export const simple = {
  button,
  table,
  slider,
  toggle,
  popover: ({ tag: t, options: o }: Example) =>
    t(
      'Popover.Root',
      {},
      t('Button', { variant: 'outline', type: 'button' }, 'Project details'),
      t(
        'Popover.Content',
        { 'aria-label': 'Project details', side: o.Side, align: o.Align, activation: o.Open },
        t('strong', {}, 'Atlas'),
        '<br />',
        '12 files · Updated today',
      ),
    ),
  tooltip,
  menu,
  'context-menu': (e: Example) => menuExample(e, 'context'),
  kbd,
  shimmer,
  crossfade: status,
  'segmented-control': segmented,
  lightbox,
  truncate,
  highlight,
  badge,
  glass,
}
