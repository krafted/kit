import { observeOrbit } from './orbit'
// Observe the private halo node so consumer refs on the form and field stay untouched.
export function observeLayout(anchor: Element) {
  const form = anchor.closest('form')!
  const orbit = observeOrbit(form)
  const resize = new ResizeObserver(refresh)
  let addon: HTMLElement | null = null
  let width = 0
  function refresh() {
    orbit.sync()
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
  changes.observe(form, { childList: true, attributes: true, attributeFilter: ['data-variant'] })
  bounds.observe(form)
  const input = () => measureField(form)
  form.addEventListener('input', input)
  const reset = () => queueMicrotask(refresh)
  form.addEventListener('reset', reset)
  refresh()
  return () => {
    orbit.disconnect()
    changes.disconnect()
    resize.disconnect()
    bounds.disconnect()
    form.removeEventListener('input', input)
    form.removeEventListener('reset', reset)
  }
}

function measureAddon(form: HTMLElement, addon: HTMLElement | null) {
  const size = addon ? addon.offsetHeight : 0
  form.dataset.addon = size ? 'open' : 'closed'
  form.style.setProperty('--ak-addon-size', size + 'px')
}

export function measureField(form: HTMLElement) {
  const field = form.querySelector<HTMLTextAreaElement>(':scope[data-variant=compact] > .ak-box > textarea')
  if (!field) return
  const filled = field.value.length > 0
  form.toggleAttribute('data-filled', filled)
  const height = filled ? contentHeight(field) : 30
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
