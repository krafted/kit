import { Example, indent, js } from './native'
import { gallery } from './gallery'
import { workspace } from './workspace'
import { turns } from './turns'
import { items } from './items'

export function repeat(e: Example, list: string, name: string, key: string, body: string) {
  const inside = indent(body)
  if (e.lang === 'vue') return `<template v-for="${name} in ${list}" :key="${key}">\n${inside}\n</template>`
  if (e.lang === 'svelte') return `{#each ${list} as ${name} (${key})}\n${inside}\n{/each}`
  return loop(e, list, name, key, body)
}
function loop(e: Example, list: string, name: string, key: string, body: string) {
  if (e.lang === 'lit') {
    e.imports.add('import { repeat } from "lit/directives/repeat.js"')
    return (
      '${repeat(' + list + ', ' + name + ' => ' + key + ', ' + name + ' => html`\n' + indent(body) + '\n`)}'
    )
  }
  if (e.lang === 'solid') {
    e.imports.add('import { For } from "solid-js"')
    return '<For each={' + list + '}>{' + name + ' => (\n' + indent(body) + '\n)}</For>'
  }
  return (
    '{' +
    list +
    '.map(' +
    name +
    ' => (\n' +
    indent(body.replace(/^<[\w.]+/, '$& key={' + key + '}')) +
    '\n))}'
  )
}
function queue(e: Example) {
  const { tag: t } = e
  const data = [
    { text: 'Choose a cover photo', files: gallery.slice(0, 2).map((g) => g.name) },
    { text: 'Review the draft', files: ['Notes.md', 'Draft.pdf'] },
    { text: 'Trim the video', files: ['Flower.mp4'] },
  ]
  e.data.push('const initial = ' + JSON.stringify(data, null, 2))
  const rows = e.state('rows', 'initial')
  const start =
    e.lang === 'lit'
      ? '(event: CustomEvent) => { const { from, to } = event.detail;'
      : '(from: number, to: number) => {'
  const move =
    start +
    ' const next = ' +
    rows.read +
    '.slice(); next.splice(to, 0, ...next.splice(from, 1)); ' +
    rows.set('next') +
    ' }'
  const media = 'https://kit.krafted.dev/gallery/'
  e.data.push(
    'const previews: Record<string, string> = ' +
      JSON.stringify(
        Object.fromEntries(gallery.map((g) => [g.name, media + g.src.split('/').pop()])),
        null,
        2,
      ),
  )
  const attachment = t('Queue.Attachment', { name: js('file'), src: js('previews[file]') })
  const image = t(
    'Lightbox.Trigger',
    { src: js('previews[file]'), alt: js('file'), kind: js("file.endsWith('.mp4') ? 'video' : 'image'") },
    attachment,
  )
  const files = repeat(
    e,
    'row.files',
    'file',
    'file',
    t('span', { style: 'display:contents' }, conditional(e, 'previews[file]', image, attachment)),
  )
  const item = t(
    'Queue.Item',
    { label: js("'Move ' + row.text") },
    t('Truncate', {}, e.text('row.text')),
    t('Lightbox.Root', { 'aria-label': js('row.text') }, files),
  )
  return t('Queue.Root', { onReorder: js(move) }, repeat(e, rows.value, 'row', 'row.text', item))
}
export function conditional(e: Example, test: string, yes: string, no: string) {
  if (e.lang === 'vue')
    return '<template v-if="' + test + '">' + yes + '</template><template v-else>' + no + '</template>'
  if (e.lang === 'svelte') return '{#if ' + test + '}' + yes + '{:else}' + no + '{/if}'
  return branch(e, test, yes, no)
}
function branch(e: Example, test: string, yes: string, no: string) {
  if (e.lang === 'lit') return '${' + test + ' ? html`' + yes + '` : html`' + no + '`}'
  return '{' + test + ' ? (' + yes + ') : (' + no + ')}'
}
function tabs(e: Example) {
  const { tag: t, options: o } = e
  const entries = workspace.slice(0, o.Tabs === 'many' ? workspace.length : 2)
  const data = entries.map(({ name, rows }) => ({
    name,
    rows: rows.map((row) => [row.label, row.detail].join(' · ')),
  }))
  e.data.push('const initial = ' + JSON.stringify(data, null, 2))
  const list = e.state('tabs', 'initial')
  const props = {
    variant: o.Style,
    orientation: o.Layout,
    scrollMode: o.Scroll,
    reorderable: o.Reorderable !== 'off',
    defaultValue: 'Pull requests',
  }
  const close = js('() => { ' + list.set(list.read + '.filter(t => t !== tab)') + ' }')
  const item = t(
    'Tabs.Item',
    {},
    t('Tabs.Trigger', { value: js('tab.name') }, e.text('tab.name')),
    conditional(
      e,
      "tab.name !== 'Files'",
      t('Tabs.Close', { 'aria-label': js("'Close '+tab.name"), onClick: close }, '×'),
      t('span'),
    ),
    t('Tabs.Preview', {}, t('strong', {}, e.text('tab.name')), t('div', {}, e.text('tab.rows[0]'))),
  )
  const bar = t('Tabs.List', { 'aria-label': 'Workspace' }, repeat(e, list.value, 'tab', 'tab.name', item))
  const content = t(
    'Tabs.Content',
    { value: js('tab.name') },
    repeat(e, 'tab.rows', 'row', 'row', t('div', {}, e.text('row'))),
  )
  const add = js(
    '() => { ' +
      list.set('[...' + list.read + ", {name: 'Untitled '+Date.now(), rows: ['Start writing…']}]") +
      ' }',
  )
  return t(
    'Tabs.Root',
    props,
    t('Tabs.Bar', {}, bar, t('Button', { variant: 'ghost', 'aria-label': 'Add tab', onClick: add }, '+')),
    repeat(e, list.value, 'tab', 'tab.name', content),
  )
}
function trail(e: Example) {
  const { tag: t, options: o } = e
  e.data.push('const turns = ' + JSON.stringify(turns, null, 2))
  const jump = e.lang === 'lit' ? '(event: CustomEvent) => { const id = event.detail;' : '(id: string) => {'
  const action = js(jump + " document.getElementById('turn-'+id)?.scrollIntoView({block: 'nearest'}) }")
  const segment = t(
    'TurnTrail.Segment',
    { value: js('turn.id'), size: js('turn.size'), label: js('turn.prompt') },
    t('Truncate', {}, e.text('turn.prompt')),
    t('div', {}, e.text('turn.reply')),
  )
  const chat = t(
    'section',
    { id: js("'turn-'+turn.id"), 'data-turn-id': js('turn.id') },
    t('strong', {}, e.text('turn.prompt')),
    t('p', {}, e.text('turn.reply')),
  )
  const viewport = t(
    'div',
    { id: 'chat', style: 'height:320px; overflow:auto; padding:32px' },
    repeat(e, 'turns', 'turn', 'turn.id', chat),
  )
  return t(
    'div',
    { style: 'position:relative' },
    viewport,
    t(
      'TurnTrail.Root',
      { viewportId: 'chat', side: o.Side, align: o.Align, onTurnSelect: action },
      repeat(e, 'turns', 'turn', 'turn.id', segment),
    ),
  )
}
function command(e: Example) {
  const status = e.state('selection', "''")
  const handler =
    e.lang === 'lit'
      ? '(event: CustomEvent) => { const item = event.detail;'
      : '(item: { label: string }) => {'
  e.imports.add('import type { CommandItem } from "@/components/command/command"')
  e.data.push(
    'const items: CommandItem[] = ' + JSON.stringify(items, null, 2),
    `async function search(query: string, signal: AbortSignal) {
  await new Promise(resolve => setTimeout(resolve, 480))
  if (signal.aborted) return []
  return [{ id: 'all', label: 'Search workspace for “' + query + '”', detail: 'All files' }]
}`,
  )
  return e.tag(
    'div',
    {},
    e.tag('Command', {
      items: js('items'),
      search: js('search'),
      onSelect: js(handler + status.set('item.label') + ' }'),
    }),
    e.tag('span', { role: 'status' }, e.text(status.value)),
  )
}
export const collections = { queue, command, tabs, 'turn-trail': trail }
