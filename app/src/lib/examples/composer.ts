import { contextSample } from './usage'
import { Example, js } from './native'
import { repeat, conditional } from './collections'
import { samples } from './samples'
import { suggestions } from '../suggestions'
import { gallery } from './gallery'

function suggestionMenu(e: Example) {
  const items = suggestions.map(({ id, label, trigger, value, group, detail }) => ({
    id,
    label,
    trigger,
    value,
    group,
    detail,
  }))
  e.data.push('const suggestions = [\n  ' + items.map((item) => JSON.stringify(item)).join(',\n  ') + '\n]')
  return e.tag('SuggestionMenu', { items: js('suggestions') })
}
function attachments(e: Example) {
  const { tag: t } = e
  const photos = gallery
    .slice(0, 2)
    .map((photo) => ({ ...photo, src: 'https://kit.krafted.dev' + photo.src }))
  const files = e.state('photos', JSON.stringify(photos, null, 2))
  const remove = js('() => { ' + files.set(files.read + '.filter(p => p !== photo)') + ' }')
  const image = t(
    'Lightbox.Trigger',
    { src: js('photo.src'), alt: js('photo.alt') },
    t('Queue.Attachment', { src: js('photo.src'), name: js('photo.name') }),
  )
  const close = t(
    'button',
    { type: 'button', class: 'ak-remove', 'aria-label': js("'Remove '+photo.name"), onClick: remove },
    '×',
  )
  return t(
    'Lightbox.Root',
    { class: 'ak-attachments', 'aria-label': 'Draft attachments' },
    repeat(e, files.value, 'photo', 'photo.src', t('span', { class: 'ak-attachment' }, image, close)),
  )
}
function queue(e: Example) {
  const { tag: t } = e
  const queued = e.state('queued', 'true')
  const remove = js('() => { ' + queued.set('false') + ' }')
  const action = t('Button', { variant: 'ghost', size: 'sm', onClick: remove }, 'Steer')
  const row = t(
    'Queue.Item',
    { label: 'Move message' },
    t('Truncate', {}, 'Run the tests before committing.'),
    action,
    t('Button', { variant: 'ghost', size: 'sm', onClick: remove }, 'Delete'),
  )
  return conditional(e, queued.value, t('Queue.Root', { onReorder: js('() => {}') }, row), t('span'))
}
function tools(e: Example) {
  const { tag: t } = e
  const model = e.state('model', "'Aster Bloom'")
  const choices = ['Aster Bloom', 'Ember Kite', 'Cedar Mist'].map((label) =>
    t('Menu.Item', { onClick: js('() => { ' + model.set("'" + label + "'") + ' }') }, label),
  )
  const menu = t(
    'Menu.Root',
    {},
    t(
      'Menu.Trigger',
      { variant: 'ghost', size: 'sm', 'aria-label': js(model.value) },
      '✽',
      e.options.Size === 'compact' ? '' : e.text(model.value),
      '⌄',
    ),
    t('Menu.Content', {}, ...choices),
  )
  return t(
    'span',
    { class: 'ak-tools' },
    t(
      'label',
      { 'aria-label': 'Choose local attachment' },
      '+',
      t('input', { type: 'file', name: 'attachments', hidden: true, multiple: true }),
    ),
    menu,
  )
}
function submit(e: Example) {
  if (e.lang === 'remix') {
    e.imports.add('import { on } from "remix/component"')
    return {
      mix: js(
        'on("submit", event => { event.preventDefault(); console.log(new FormData(event.currentTarget)) })',
      ),
    }
  }
  if (e.lang === 'react')
    return {
      onSubmit: js('event => { event.preventDefault(); console.log(new FormData(event.currentTarget)) }'),
    }
  return {
    onSubmit: js(
      '(event: Event) => { event.preventDefault(); console.log(new FormData(event.target as HTMLFormElement)) }',
    ),
  }
}
function working(e: Example) {
  const busy = e.state('working', 'true')
  const stop = '() => { ' + busy.set('false') + ' }'
  if (e.lang === 'lit') return { working: js(busy.value), onStop: js(stop) }
  return { onStop: js(busy.value + ' ? ' + stop + ' : undefined') }
}
function draft(e: Example) {
  const text = e.state('draft', "''")
  e.data.push('const hint = "Review the latest changes and summarize the results."')
  const suggestion = js(
    'hint.startsWith(' + text.value + ') ? hint.slice(' + text.value + '.length) : undefined',
  )
  const value =
    e.lang === 'react' ? 'event.currentTarget.value' : '(event.target as HTMLTextAreaElement).value'
  const param = e.lang === 'react' ? 'event' : '(event: Event)'
  const onInput = js(param + ' => { ' + text.set(value) + ' }')
  return { suggestion, input: e.tag('Composer.Input', { onInput, 'aria-label': 'Message' }) }
}
function context(e: Example) {
  if (e.options.Context === 'off') return ''
  e.data.push('const usage = ' + JSON.stringify(contextSample(e.options.Context), null, 2))
  return e.tag('Composer.Context', { usage: js('usage') })
}
function glowing(glow: string, survey?: string) {
  return !survey && glow !== 'off'
}
export function composer(e: Example, survey?: string) {
  const { tag: t, options: o } = e
  const addon = t('Composer.Addon', {}, suggestionMenu(e), survey ?? queue(e))
  const strip = o.Attachments === 'on' ? attachments(e) : ''
  const { suggestion, input } = draft(e)
  const bar = t('Composer.Toolbar', {}, tools(e), context(e), t('Composer.Action'))
  const props = {
    size: o.Size,
    glow: glowing(o.Glow, survey),
    typeToFocus: true,
    suggestion,
    ...working(e),
    ...submit(e),
  }
  return t('Composer.Root', props, addon, t('Composer.Box', {}, strip, input, bar))
}
export function suggestion(e: Example) {
  const t = e.tag
  const input = e.lang === 'react' ? { defaultValue: 'Review [MAP-24](kit:context/MAP-24) ' } : {}
  return t(
    'Composer.Root',
    submit(e),
    t('Composer.Addon', {}, suggestionMenu(e)),
    t('Composer.Box', {}, t('Composer.Input', input), t('Composer.Toolbar', {}, t('Composer.Action'))),
  )
}
export function questionnaire(e: Example) {
  const kind = e.options.Example as keyof typeof samples
  e.data.push('const questions = ' + JSON.stringify(samples[kind], null, 2))
  const result = e.state('result', "''")
  const value =
    e.lang === 'lit' ? '(event: CustomEvent) => { const answers = event.detail;' : '(answers: unknown) => {'
  const onSubmit = js(value + result.set('JSON.stringify(answers)') + ' }')
  const form = e.tag('Questionnaire', {
    questions: js('questions'),
    onSubmit,
    onDismiss: js('() => { ' + result.set("'Dismissed'") + ' }'),
  })
  const reset = e.tag('Button', { onClick: js('() => { ' + result.set("''") + ' }') }, 'Start again')
  const content = conditional(e, result.value, e.tag('div', {}, e.text(result.value), reset), form)
  return e.options.Layout === 'composer' ? composer(e, content) : e.tag('div', {}, content)
}
export function selection(e: Example) {
  const { tag: t, options: o } = e
  const status = e.state('result', "''")
  const param =
    e.lang === 'lit' ? '(event: CustomEvent) => { const text = event.detail;' : '(text: string) => {'
  const actions = ['Chat', 'Side chat'].map((label) =>
    t(
      'SelectionGroup.Action',
      { onClick: js(param + status.set("'" + label + " · '+text") + ' }') },
      'Add to ' + label.toLowerCase(),
    ),
  )
  return t(
    'SelectionGroup.Root',
    {},
    t('p', {}, 'Good design starts with a good question.'),
    t('SelectionGroup.Toolbar', { side: o.Side, align: o.Align }, ...actions),
    t('span', { role: 'status' }, e.text(status.value)),
  )
}
