import { contextEvents } from './context'
export { contextLabel, contextRing, type ContextUsage } from './context'
import { connectCompletion } from './completion'
import { observeOrbit } from './orbit'
import { connectGlass, glassClass } from '../components/glass/glass'
export const boxClass = 'ak-box ' + glassClass

function connectInputs(form: HTMLElement) {
  const completion = connectCompletion(form)
  const context = contextEvents(form)
  return () => {
    completion()
    context()
  }
}
function observeBox(form: HTMLElement) {
  let box: HTMLElement | null = null
  let release = () => {}
  function watch() {
    const next = form.querySelector<HTMLElement>(':scope > .ak-box')
    if (next === box) return
    release()
    box = next
    release = box ? connectGlass(box) : () => {}
  }
  return { watch, disconnect: () => release() }
}

// Observe the private halo node so consumer refs on the form and field stay untouched.
export function observeLayout(anchor: Element) {
  const form = anchor.closest('form')!
  const release = connectInputs(form)
  const cancel = enableMotion(form)
  const orbit = observeOrbit(form)
  const box = observeBox(form)
  const edges = observeEdges(form)
  const resize = observeAddon(refresh)
  let addon: HTMLElement | null = null
  let width = 0
  function refresh() {
    orbit.sync()
    box.watch()
    edges.watch()
    const next = form.querySelector<HTMLElement>(':scope > .ak-addon')
    if (next !== addon) {
      resize.disconnect()
      addon = next
      if (addon) resize.observe(addon)
    }
    measureAddon(form, addon)
    measureField(form)
  }
  const bounds = new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === width) return
    width = entry.contentRect.width
    measureField(form)
  })
  const changes = new MutationObserver(refresh)
  changes.observe(form, { childList: true, attributes: true, attributeFilter: ['data-size'] })
  bounds.observe(form)
  const input = () => measureField(form)
  form.addEventListener('input', input)
  const reset = () => queueMicrotask(refresh)
  form.addEventListener('reset', reset)
  refresh()
  return () => {
    release()

    cancel()
    orbit.disconnect()
    box.disconnect()
    edges.disconnect()
    changes.disconnect()
    resize.disconnect()
    bounds.disconnect()
    form.removeEventListener('input', input)
    form.removeEventListener('reset', reset)
  }
}

// Changing the parent grid inside ResizeObserver can invalidate its own measurements in WebKit.
function observeAddon(refresh: () => void) {
  let frame = 0
  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(refresh)
  })
  return {
    observe: (el: HTMLElement) => resize.observe(el),
    disconnect() {
      resize.disconnect()
      cancelAnimationFrame(frame)
    },
  }
}
function enableMotion(form: HTMLElement) {
  // Portals can populate an initially empty add-on after the form connects.
  const measure = () => measureAddon(form, form.querySelector(':scope > .ak-addon'))
  const initial = new MutationObserver(measure)
  initial.observe(form, { childList: true, subtree: true })
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      initial.disconnect()
      measure()
      // Commit initial dimensions before enabling transitions for subsequent changes.
      void form.offsetHeight
      form.toggleAttribute('data-layout-ready', true)
    })
  })
  return () => {
    cancelAnimationFrame(frame)
    initial.disconnect()
    form.removeAttribute('data-layout-ready')
  }
}

function measureAddon(form: HTMLElement, addon: HTMLElement | null) {
  const size = addon ? addon.offsetHeight : 0
  form.dataset.addon = size ? 'open' : 'closed'
  form.style.setProperty('--ak-addon-size', size + 'px')
}

export function measureField(form: HTMLElement) {
  const field = messageField(form)
  if (!field) return
  updateEdges(field)
  if (form.dataset.size !== 'compact') return
  sizeCompact(form, field)
}
function sizeCompact(form: HTMLElement, field: HTMLTextAreaElement) {
  const filled = field.value.length > 0
  form.toggleAttribute('data-filled', filled)
  const height = filled ? contentHeight(field) : 42
  form.style.setProperty('--ak-field-size', height + 'px')
}

function contentHeight(field: HTMLTextAreaElement) {
  // Measure outside the live control to preserve selection and scroll position.
  const copy = field.cloneNode(false) as HTMLTextAreaElement
  copy.removeAttribute('id')
  copy.removeAttribute('name')
  copy.removeAttribute('autofocus')
  copy.inert = true
  copy.value = field.value
  copy.style.cssText +=
    ';position:absolute;visibility:hidden;height:0;min-height:0;max-height:none;transition:none;width:100%;overflow:hidden'
  field.after(copy)
  const height = copy.scrollHeight
  copy.remove()
  return height
}

function messageField(form: HTMLElement) {
  return form.querySelector<HTMLTextAreaElement>(
    ':scope > .ak-box > textarea:not([inert]), :scope > .ak-box > kit-composer-input > textarea:not([inert])',
  )
}
function updateEdges(field: HTMLTextAreaElement) {
  const remaining = field.scrollHeight - field.clientHeight - field.scrollTop
  field.toggleAttribute('data-before', field.scrollTop > 0.5)
  field.toggleAttribute('data-after', remaining > 0.5)
}
function observeEdges(form: HTMLElement) {
  let field: HTMLTextAreaElement | null = null
  const update = () => {
    if (field) updateEdges(field)
  }
  const resize = new ResizeObserver(update)
  let clearPrompt = () => {}
  function disconnect() {
    resize.disconnect()
    clearPrompt()
    field?.removeEventListener('scroll', update)
    field = null
  }
  function watch() {
    const next = messageField(form)
    if (next === field) return
    disconnect()
    field = next
    if (!field) return
    clearPrompt = observePrompt(field)
    resize.observe(field)
    field.addEventListener('scroll', update, { passive: true })
  }
  return { watch, disconnect }
}

export function composerPrompt(working: boolean) {
  return working
    ? 'Queue a follow-up message…'
    : 'Ask me anything. @ for context, / for commands, $ for skills.'
}

function canFade(field: HTMLTextAreaElement) {
  return (
    field.matches(':placeholder-shown') &&
    !matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches
  )
}

function observePrompt(field: HTMLTextAreaElement) {
  let clear = () => {}
  const reset = () => clear()
  const changes = new MutationObserver(([change]) => {
    if (change.oldValue === field.placeholder) return
    reset()
    if (canFade(field)) clear = fadePrompt(field, change.oldValue)
  })
  changes.observe(field, { attributeFilter: ['placeholder'], attributeOldValue: true })
  field.addEventListener('input', reset)
  return () => {
    changes.disconnect()
    field.removeEventListener('input', reset)
    reset()
  }
}

// Animate only the text. The native control keeps its caret, selection and accessible placeholder.
function fadePrompt(field: HTMLTextAreaElement, previous: string | null) {
  const layer = document.createElement('span')
  layer.className = 'ak-prompt'
  layer.setAttribute('aria-hidden', 'true')
  const style = getComputedStyle(field)
  Object.assign(layer.style, {
    left: field.offsetLeft + 'px',
    top: field.offsetTop + 'px',
    width: field.offsetWidth + 'px',
    height: field.offsetHeight + 'px',
    padding: style.padding,
    whiteSpace: style.whiteSpace,
    textOverflow: style.textOverflow,
  })
  const from = document.createElement('span')
  const to = document.createElement('span')
  from.textContent = previous
  to.textContent = field.placeholder
  layer.append(from, to)
  field.after(layer)
  const outgoing = from.animate({ opacity: [1, 0] }, { duration: 220, fill: 'forwards' })
  const incoming = to.animate({ opacity: [0, 1] }, 220)
  function clear() {
    layer.remove()
    outgoing.cancel()
    incoming.cancel()
  }
  incoming.onfinish = clear
  return clear
}
