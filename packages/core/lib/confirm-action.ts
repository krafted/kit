export type ConfirmOptions = {
  mode?: 'double-click' | 'hold'
  confirmText?: string
  timeout?: number
  duration?: number
}

/** Gate an existing button's click. Return the cleanup function to your framework. */
export function confirmAction(button: HTMLButtonElement, options?: ConfirmOptions) {
  return attach(button, options ?? {})
}
function attach(button: HTMLButtonElement, options: ConfirmOptions) {
  const events = new AbortController()
  const { signal } = events
  const prompt = doubleClick(button, options)
  const hold = options.mode === 'hold' ? holdGesture(button, options, signal) : undefined
  function reset() {
    prompt.reset()
    hold?.reset()
  }
  function click(event: MouseEvent) {
    if (unavailable(button)) return block(event)
    if (hold) return hold.click(event, prompt.click)
    prompt.click(event)
  }
  button.addEventListener('click', click, { capture: true, signal })
  button.addEventListener('blur', reset, { signal })
  window.addEventListener('blur', reset, { signal })
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (!event.composedPath().includes(button)) reset()
    },
    { signal, capture: true },
  )
  button.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') reset()
      if (repeatActivation(event)) event.preventDefault()
    },
    { signal },
  )
  button.closest('[popover]')?.addEventListener('beforetoggle', reset, { signal })
  const observer = new MutationObserver(() => {
    if (unavailable(button)) reset()
  })
  observer.observe(button, { attributes: true, attributeFilter: ['disabled', 'aria-disabled'] })
  return () => {
    reset()
    observer.disconnect()
    events.abort()
  }
}

function unavailable(button: HTMLButtonElement) {
  return !button.isConnected || button.matches(':disabled,[aria-disabled=true],[inert] *')
}

function block(event: Event) {
  event.preventDefault()
  event.stopImmediatePropagation()
}
function repeatActivation(event: KeyboardEvent) {
  return event.repeat && activationKey(event)
}
function activationKey(event: KeyboardEvent) {
  return event.key === 'Enter' || event.key === ' '
}

function doubleClick(button: HTMLButtonElement, options: ConfirmOptions) {
  const label = options.confirmText ?? 'Confirm'
  const timeout = options.timeout ?? 3000
  let restore: (() => void) | undefined
  let timer: number | undefined
  function reset() {
    window.clearTimeout(timer)
    restore?.()
    restore = undefined
  }
  function click(event: MouseEvent) {
    if (restore) return reset()
    block(event)
    restore = showPrompt(button, label)
    timer = window.setTimeout(reset, timeout)
  }
  return { reset, click }
}
function labelNode(button: HTMLButtonElement) {
  const label = button.querySelector('[data-confirm-label]') ?? button
  const text = Array.from(label.childNodes).find(
    (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
  )
  return { label, text }
}
function showPrompt(button: HTMLButtonElement, prompt: string) {
  const { label, text } = labelNode(button)
  const original = text?.textContent
  const name = button.getAttribute('aria-label')
  const message = text ?? label.appendChild(document.createTextNode(''))
  button.dataset.confirming = 'true'
  button.setAttribute('aria-label', prompt)
  message.textContent = prompt
  return () => {
    delete button.dataset.confirming
    if (name === null) button.removeAttribute('aria-label')
    else button.setAttribute('aria-label', name)
    if (text) text.textContent = original!
    else message.remove()
  }
}

function holdGesture(button: HTMLButtonElement, options: ConfirmOptions, signal: AbortSignal) {
  const duration = options.duration ?? 800
  let timer: number | undefined
  let clear: (() => void) | undefined
  let committing = false
  function reset() {
    window.clearTimeout(timer)
    clear?.()
    clear = undefined
  }
  function commit() {
    reset()
    if (unavailable(button)) return
    committing = true
    try {
      button.click()
    } finally {
      committing = false
    }
  }
  function start() {
    if (clear || unavailable(button)) return
    clear = fill(button, duration)
    timer = window.setTimeout(commit, duration)
  }
  holdPointer(button, signal, start, reset)
  button.addEventListener(
    'keydown',
    (event) => {
      if (!activationKey(event)) return
      event.preventDefault()
      if (!event.repeat) start()
    },
    { signal },
  )
  button.addEventListener(
    'keyup',
    (event) => {
      if (activationKey(event)) reset()
    },
    { signal },
  )
  function click(event: MouseEvent, fallback: (event: MouseEvent) => void) {
    if (committing) return
    if (event.detail > 0) return block(event)
    fallback(event)
  }
  return { reset, click }
}

function holdPointer(button: HTMLButtonElement, signal: AbortSignal, start: () => void, reset: () => void) {
  button.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || !event.isPrimary) return
      button.setPointerCapture(event.pointerId)
      start()
    },
    { signal },
  )
  button.addEventListener(
    'pointermove',
    (event) => {
      if (!button.hasPointerCapture(event.pointerId)) return
      if (!inside(event, button.getBoundingClientRect())) reset()
    },
    { signal },
  )
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, reset, { signal })
  }
  button.addEventListener('contextmenu', (event) => event.preventDefault(), { signal })
}
function inside(event: PointerEvent, rect: DOMRect) {
  return between(event.clientX, rect.left, rect.right) && between(event.clientY, rect.top, rect.bottom)
}
function between(value: number, min: number, max: number) {
  return value >= min && value <= max
}

function fill(button: HTMLButtonElement, duration: number) {
  const overlay = document.createElement('span')
  const position = button.style.position
  if (getComputedStyle(button).position === 'static') button.style.position = 'relative'
  button.dataset.holding = 'true'
  overlay.setAttribute('aria-hidden', 'true')
  overlay.style.cssText =
    'position:absolute;inset:0;border-radius:inherit;background:currentColor;opacity:.22;pointer-events:none'
  button.append(overlay)
  const animation = overlay.animate(progressFrames(button), { duration, fill: 'forwards' })
  return () => {
    animation.cancel()
    overlay.remove()
    delete button.dataset.holding
    button.style.position = position
  }
}
function progressFrames(button: HTMLButtonElement) {
  const start = button.matches(':dir(rtl)') ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'
  const keyframes = matchMedia('(prefers-reduced-motion: reduce)').matches
    ? [{ opacity: 0.08 }, { opacity: 0.28 }]
    : [{ clipPath: start }, { clipPath: 'inset(0 0 0 0)' }]
  return keyframes
}
