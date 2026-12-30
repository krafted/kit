import '../../theme.css'
import { ChevronLeft, ChevronRight, X, MessageCircleQuestionMark, Pencil, Info, type IconNode } from 'lucide'
import { highlightRow } from '../../lib/row-highlight'
import { mask } from '../../lib/icon-mask'
import { classes } from './questionnaire.gen'
import './questionnaire.gen.css'
export { classes }
const glyphs = {
  question: MessageCircleQuestionMark,
  previous: ChevronLeft,
  next: ChevronRight,
  close: X,
  write: Pencil,
  info: Info,
}
export type Icon = keyof typeof glyphs
export type Choice = {
  value: string
  label: string
  description?: string
  recommended?: boolean
  disabled?: boolean
}
export type Question = {
  id: string
  prompt: string
  options: readonly Choice[]
  multiple?: boolean
  placeholder?: string
  freeform?: boolean
}
export type Answers = Record<string, { values: string[]; text: string }>
export type QuestionnaireOptions = {
  questions: readonly Question[]
  label?: string
  icons?: Partial<Record<Icon, IconNode>>
  onSubmit?: (answers: Answers) => void
  onDismiss?: () => void
  onPageChange?: (index: number) => void
}
export function icon(p: QuestionnaireOptions, key: Icon) {
  return mask(p.icons?.[key] ?? glyphs[key])
}
function title(p: QuestionnaireOptions) {
  return p.label ?? 'Question'
}
export function pageProps(p: QuestionnaireOptions, index: number) {
  const q = p.questions[index]
  const total = p.questions.length
  const last = index === total - 1
  return {
    title: title(p),
    q,
    index,
    last,
    pages: total > 1,
    count: index + 1 + ' of ' + total,
    action: last ? 'Submit' : 'Next',
    placeholder: q.placeholder ?? 'Or write your own response',
  }
}
export function shortcut(i: number) {
  if (i < 9) return String(i + 1)
}
function options(page: HTMLElement) {
  return Array.from(page.querySelectorAll<HTMLButtonElement>('[data-answer]'))
}
function field(page: HTMLElement) {
  return page.querySelector('input')
}
function read(page: HTMLElement) {
  const values = options(page)
    .filter((b) => b.getAttribute('aria-pressed') === 'true')
    .map((b) => b.value)
  return { values, text: field(page)?.value.trim() ?? '' }
}
function answered(answer: Answers[string]) {
  return !!(answer.values.length || answer.text)
}
export function responses(pages: HTMLElement[]): Answers {
  return Object.fromEntries(
    pages.map((page) => [page.dataset.qPage!, read(page)] as const).filter(([, value]) => answered(value)),
  )
}
function update(page: HTMLElement) {
  const button = page.querySelector<HTMLButtonElement>('[data-q-accept] button')!
  button.disabled = !answered(read(page))
}
function clearChoices(page: HTMLElement) {
  options(page).forEach((b) => b.setAttribute('aria-pressed', 'false'))
}
function clearText(page: HTMLElement) {
  const input = field(page)
  if (input) input.value = ''
}
function toggle(page: HTMLElement, button: HTMLButtonElement) {
  if (page.dataset.multi !== 'true') {
    clearChoices(page)
    clearText(page)
  }
  button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'))
  update(page)
}
function flash(button: HTMLElement) {
  const row = button.closest<HTMLElement>('[data-q-row]')!
  row.dataset.qFlash = ''
  return () => delete row.dataset.qFlash
}
function advance(button: HTMLElement, current: () => HTMLElement, go: (by: number) => void) {
  const clear = flash(button)
  const timer = window.setTimeout(() => {
    clear()
    if (current().dataset.multi !== 'true') go(1)
  }, 360)
  return () => {
    clearTimeout(timer)
    clear()
  }
}
function hidePage(page: HTMLElement) {
  highlightRow(page)
  page.hidden = true
}
type Actions = ReturnType<typeof controls>
function controls(root: HTMLElement, get: () => QuestionnaireOptions) {
  const pages = () => Array.from(root.querySelectorAll<HTMLElement>('[data-q-page]'))
  const current = () => root.querySelector<HTMLElement>('[data-q-page]:not([hidden])')!
  let cancel = () => {}
  function go(by: number) {
    const all = pages()
    const page = current()
    const index = all.indexOf(page) + by
    if (!all[index]) return
    cancel()
    hidePage(page)
    const next = all[index]
    next.hidden = false
    update(next)
    next.focus({ preventScroll: true })
    get().onPageChange?.(index)
  }
  function finish() {
    if (current() !== pages().at(-1)) return go(1)
    cancel()
    get().onSubmit?.(responses(pages()))
  }
  function accept() {
    if (!answered(read(current()))) return
    finish()
  }
  function skip() {
    clearText(current())
    clearChoices(current())
    update(current())
    finish()
  }
  function choose(button: HTMLButtonElement) {
    cancel()
    toggle(current(), button)
    cancel = advance(button, current, go)
  }
  return {
    current,
    choose,
    accept,
    skip,
    go,
    cancel: () => cancel(),
    dismiss: () => {
      cancel()
      get().onDismiss?.()
    },
  }
}
function input(actions: Actions) {
  actions.cancel()
  const page = actions.current()
  if (page.dataset.multi !== 'true') clearChoices(page)
  update(page)
}
function click(event: MouseEvent, a: Actions) {
  const el = (event.target as HTMLElement).closest('button')
  if (!el || el.disabled) return
  act(el, a)
}
function act(el: HTMLButtonElement, a: Actions) {
  if (el.hasAttribute('data-answer')) return a.choose(el)
  command(el.closest<HTMLElement>('[data-act]')?.dataset.act, a)
}
function command(action: string | undefined, a: Actions) {
  const commands: Record<string, () => void> = {
    previous: () => a.go(-1),
    next: () => a.go(1),
    accept: a.accept,
    skip: a.skip,
    dismiss: a.dismiss,
  }
  if (action) commands[action]()
}
function ignore(e: KeyboardEvent) {
  return [e.altKey, e.ctrlKey, e.metaKey, e.shiftKey, e.isComposing, e.defaultPrevented, e.repeat].some(
    Boolean,
  )
}
function type(e: KeyboardEvent, a: Actions) {
  if (e.key !== 'Enter') return
  e.preventDefault()
  if (!e.repeat) a.accept()
}
function key(e: KeyboardEvent, a: Actions) {
  if (ignore(e)) return
  if (e.target instanceof HTMLInputElement) return type(e, a)
  keyAction(e, a)
}
function keyAction(e: KeyboardEvent, a: Actions) {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') return turn(e, a)
  numeric(e, a)
}
function numeric(e: KeyboardEvent, a: Actions) {
  if (!/^[1-9]$/.test(e.key)) return
  selectIndex(e, a)
}
function selectIndex(e: KeyboardEvent, a: Actions) {
  const button = options(a.current())[Number(e.key) - 1]
  if (button?.disabled !== false) return
  e.preventDefault()
  a.choose(button)
}
function turn(e: KeyboardEvent, a: Actions) {
  e.preventDefault()
  a.go(e.key === 'ArrowRight' ? 1 : -1)
}
function trackAnswers(root: HTMLElement, current: Actions['current'], signal: AbortSignal) {
  let hovered: HTMLElement | null = null
  function refresh() {
    highlightRow(current(), hovered ?? undefined)
  }
  function clear() {
    hovered = null
    refresh()
  }
  function point(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    const target = event.target as Element
    if (target === current()) return
    hovered = target.closest<HTMLElement>('[data-q-row]:has([data-answer]:enabled)')
    refresh()
  }
  root.addEventListener('pointerover', point, { signal })
  root.addEventListener('pointerleave', clear, { signal })
  root.addEventListener('pointercancel', clear, { signal })
  const resize = new ResizeObserver(refresh)
  resize.observe(root)
  signal.addEventListener('abort', () => resize.disconnect())
}

export function connectQuestionnaire(root: HTMLElement, get: () => QuestionnaireOptions) {
  const events = new AbortController()
  const { signal } = events
  const a = controls(root, get)
  trackAnswers(root, a.current, signal)
  queueMicrotask(() => {
    if (!signal.aborted) root.querySelectorAll<HTMLElement>('[data-q-page]').forEach(update)
  })
  root.addEventListener('click', (e) => click(e, a), { signal })
  root.addEventListener('input', () => input(a), { signal })
  root.addEventListener('keydown', (e) => key(e, a), { signal })
  return () => {
    events.abort()
    a.cancel()
  }
}
