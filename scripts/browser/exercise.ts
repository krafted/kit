// Run one interaction per group before random exploration so short runs cannot skip a control.
const covered = new Set<string>()
function find<T extends HTMLElement = HTMLElement>(selector: string) {
  const el = document.querySelector<T>(selector)
  if (!el) throw Error('Missing ' + selector)
  return el
}
async function until(description: string, check: () => unknown) {
  let attempts = 150
  while (!check()) {
    if (--attempts === 0) throw Error('Timed out waiting for ' + description)
    await new Promise(requestAnimationFrame)
  }
}
function present(selector: string) {
  return until(selector, () => document.querySelector(selector))
}
function key(element: Element, value: string) {
  element.dispatchEvent(new KeyboardEvent('keydown', { key: value, cancelable: true, bubbles: true }))
}
function suggest() {
  const editor = find('.ak-editor')
  editor.focus()
  document.execCommand('insertText', false, ' /')
}
function context() {
  find('[data-context-trigger]').dispatchEvent(
    new MouseEvent('contextmenu', { button: 2, bubbles: true, cancelable: true, clientX: 88, clientY: 68 }),
  )
}
function select() {
  window.getSelection()?.selectAllChildren(find('#text p'))
  document.dispatchEvent(new Event('selectionchange'))
}
function hover() {
  find('#controls [data-kit-tip-trigger]').dispatchEvent(
    new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }),
  )
}
async function panels() {
  find('#controls [data-dialog-trigger]').click()
  await present('[data-dialog-content]:modal')
  find('[data-dialog-close]').click()
  covered.add('dialog')
  find('#controls summary').click()
  await present('[data-accordion-item][open]')
  covered.add('accordion')
  const email = find<HTMLInputElement>('.kit-field input[name=contact]')
  email.value = 'invalid'
  if (email.checkValidity()) throw Error('Field accepted invalid email')
  email.value = 'sam@example.com'
  if (!email.checkValidity()) throw Error('Field rejected valid email')
  covered.add('field')
}
async function menus() {
  find('#controls button[data-slot=button]:disabled').click()
  const first = find('#controls [role=toolbar] button')
  first.focus()
  first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
  await until('toolbar focus', () => document.activeElement?.textContent === 'More')
  covered.add('toolbar')
  find('#controls [data-show-details]').click()
  await present('[data-kit-popover]:popover-open')
  find('[data-kit-popover]:popover-open').hidePopover()
  covered.add('popover')
  hover()
  await present('#controls [role=tooltip]:popover-open')
  covered.add('button').add('tooltip')
  find('#controls button[aria-haspopup=menu]').click()
  await present('[role=menu]:popover-open')
  find('[role=menu]:popover-open [role=menuitem]:enabled').click()
  covered.add('menu')
  context()
  await present('[role=menu]:popover-open')
  find('[role=menu]:popover-open [role=menuitem]').click()
  covered.add('context-menu')
}
async function navigate() {
  find('[role=radio][value=grid]').click()
  await present('[role=radio][value=grid][aria-checked=true]')
  covered.add('segmented-control')
  find('[role=tab][data-value=notes]').click()
  await present('[role=tabpanel][data-value=notes]:not([hidden])')
  covered.add('tabs')
  find('#trail button[data-value=sea]').click()
  await present('#trail button[data-value=sea][aria-current]')
  covered.add('turn-trail')
}
async function text(change: (value: string) => void) {
  const band = find('[data-shimmer-band]')
  if (!matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches) {
    await until('single shimmer sweep', () => band.getAnimations().length === 1)
  }
  const path = find('[data-truncate-variant=ellipsis][data-truncate-position=middle]')
  await until('middle ellipsis', () => path.textContent?.includes('…'))
  find('table[data-table] td').dispatchEvent(
    new PointerEvent('pointermove', { pointerType: 'mouse', bubbles: true }),
  )
  await until('table row', () => !!document.querySelector('[data-table-active=row]'))
  covered.add('table')
  covered.add('shimmer').add('truncate')
  change('Finished')
  await until('crossfade', () => find('[data-crossfade-current]').textContent === 'Finished')
  covered.add('crossfade')
  find('#text p').scrollIntoView({ block: 'center', behavior: 'instant' })
  select()
  await present('[data-selection-toolbar]:popover-open')
  find('[data-selection-toolbar] button').click()
  await until('quoted selection', () => document.body.dataset.quote === 'Selected words')
  window.getSelection()?.removeAllRanges()
  covered.add('selection-group')
}
async function gallery() {
  await present('#gallery > .kit-glass mark')
  if (find('#gallery mark').textContent !== 'Sky') throw Error('Incorrect highlight')
  if (find('[data-badge]').textContent !== '2') throw Error('Missing badge')
  await present('#gallery [data-kbd][aria-label="Command + K"] kbd i[aria-label=command]')
  covered.add('glass').add('highlight').add('badge').add('kbd')
  const slider = find<HTMLInputElement>('#gallery input[type=range]')
  slider.value = '75'
  slider.dispatchEvent(new Event('input', { bubbles: true }))
  await until('slider', () => slider.parentElement!.style.getPropertyValue('--slider-progress') === '0.75')
  covered.add('slider')
  const toggle = find<HTMLInputElement>('input[role=switch]:enabled')
  toggle.click()
  await until('toggle', () => toggle.checked)
  covered.add('toggle')
  key(find('[data-queue-handle]'), 'ArrowDown')
  await until('queue move', () => find('[data-queue-status]').textContent)
  covered.add('queue')
  find('[data-lightbox-trigger]').click()
  await present('dialog[open] .lb-stage')
  key(find('dialog[open]'), 'ArrowRight')
  await present('dialog .lb-stage img[alt=Sea]')
  find('dialog [aria-label^=Close]').click()
  await until('lightbox closed', () => !document.querySelector('dialog[open]'))
  covered.add('lightbox')
}
async function inputs() {
  const input = find<HTMLInputElement>('[data-command] input')
  input.focus()
  input.value = 'op'
  input.dispatchEvent(new InputEvent('input', { bubbles: true }))
  await present('[data-command] [role=option] mark')
  input.value = ''
  input.dispatchEvent(new InputEvent('input', { bubbles: true }))
  covered.add('command')
  find('[data-q-page]:not([hidden]) [data-answer][value=sky]').click()
  await present('[data-q-page=tags]:not([hidden])')
  covered.add('questionnaire')
  const editor = find('.ak-editor')
  editor.focus()
  document.execCommand('insertText', false, '@')
  await present('[data-suggestions] [role=option]')
  key(editor, 'Enter')
  await present('[data-suggestion-token]')
  covered.add('composer').add('suggestion-menu')
}
export async function exercise(change: (value: string) => void) {
  document.addEventListener('submit', (event) => event.preventDefault())
  await present('#trail [aria-current]')
  await gallery()
  await panels()
  await menus()
  await navigate()
  await text(change)
  await inputs()
  const actions: Record<string, () => void> = {
    suggest,
    context,
    select,
    hover,
    change: () => change(find('[data-crossfade-current]').textContent === 'Ready' ? 'Finished' : 'Ready'),
  }
  document.addEventListener('exercise', (event) => actions[(event as CustomEvent<string>).detail]?.())
  await fetch('/ready', { method: 'POST', body: JSON.stringify([...covered]) })
  document.querySelector('main')!.dataset.ready = ''
}
