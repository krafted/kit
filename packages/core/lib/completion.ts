const editorSelector = '.ak-editor, textarea:not([aria-hidden="true"],[inert],:disabled,[readonly])'
function plainKey(event: KeyboardEvent) {
  return !event.isComposing && !event.defaultPrevented
}
function modified(event: KeyboardEvent) {
  return event.altKey || event.metaKey || event.ctrlKey
}
function typing(event: KeyboardEvent) {
  if (!plainKey(event) || modified(event)) return false
  return event.key.length === 1
}
function available(form: HTMLElement) {
  if (form.dataset.typeToFocus !== 'true') return false
  return !form.ownerDocument.querySelector('dialog[open],:popover-open')
}
function target(form: HTMLElement, event: KeyboardEvent) {
  if (event.target !== form.ownerDocument.body || !available(form)) return
  const input = form.querySelector<HTMLElement>('.ak-box :is(' + editorSelector + ')')
  return shown(input)
}
function shown(input: HTMLElement | null) {
  if (input?.checkVisibility()) return input
}
function write(input: HTMLElement, text: string) {
  if (!(input instanceof HTMLTextAreaElement)) {
    input.dispatchEvent(new CustomEvent('kit-insert', { detail: text }))
    return
  }
  input.setRangeText(text, input.selectionStart, input.selectionEnd, 'end')
  input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }))
}
function atEnd(input: HTMLElement) {
  if (input instanceof HTMLTextAreaElement) return input.selectionStart === input.value.length
  return richEnd(input)
}
function richEnd(input: HTMLElement) {
  const selection = input.ownerDocument.getSelection()
  if (!selection?.isCollapsed) return false
  return selectionAtEnd(input, selection)
}
function selectionAtEnd(input: HTMLElement, selection: Selection) {
  if (!input.contains(selection.anchorNode)) return false
  const rest = selection.getRangeAt(0).cloneRange()
  rest.setEnd(input, input.childNodes.length)
  return !rest.toString() && !rest.cloneContents().querySelector('[data-suggestion-token]')
}
function visible(input: HTMLElement, form: HTMLElement) {
  if (!form.contains(input)) return false
  if (!input.matches(editorSelector)) return false
  return ready(input, form)
}
function ready(input: HTMLElement, form: HTMLElement) {
  if (!atEnd(input)) return false
  return !form.querySelector('[data-suggestions]:not([hidden])')
}
function completion(form: HTMLElement) {
  const input = form.ownerDocument.activeElement
  if (!(input instanceof HTMLElement)) return
  if (visible(input, form)) return input
}
function accept(event: KeyboardEvent) {
  if (event.key !== 'Tab' || event.shiftKey) return false
  return unmodified(event)
}
function unmodified(event: KeyboardEvent) {
  return plainKey(event) && !modified(event)
}
function mirror(input: HTMLElement, layer: HTMLElement) {
  const css = getComputedStyle(input)
  Object.assign(layer.style, {
    left: input.offsetLeft + 'px',
    top: input.offsetTop + 'px',
    width: input.clientWidth + 'px',
    height: input.clientHeight + 'px',
    padding: css.padding,
    font: css.font,
    letterSpacing: css.letterSpacing,
    whiteSpace: css.whiteSpace,
    overflowWrap: css.overflowWrap,
  })
  const prefix = document.createElement('span')
  prefix.style.visibility = 'hidden'
  if (input instanceof HTMLTextAreaElement) prefix.textContent = input.value
  else copyText(prefix, input)
  return prefix
}
function copyText(prefix: HTMLElement, input: HTMLElement) {
  for (const node of input.childNodes) {
    prefix.append(node instanceof HTMLElement ? spacer(node) : node.cloneNode())
  }
}
// Match token widths without duplicating interactive nodes or their identifiers.
function spacer(node: HTMLElement) {
  const space = document.createElement('span')
  space.style.display = 'inline-block'
  space.style.width = node.getBoundingClientRect().width + 'px'
  return space
}
function draw(layer: HTMLElement, input: HTMLElement, value: string) {
  const prefix = mirror(input, layer)
  const suffix = document.createElement('span')
  suffix.textContent = value
  const hint = layer.lastElementChild as HTMLElement
  layer.firstElementChild!.replaceChildren(prefix, suffix)
  layer.toggleAttribute('data-visible', true)
  if (layer.scrollHeight > layer.clientHeight) fit(layer, prefix, suffix, hint)
  layer.scrollTop = input.scrollTop
  layer.scrollLeft = input.scrollLeft
}
function fit(layer: HTMLElement, prefix: HTMLElement, suffix: HTMLElement, hint: HTMLElement) {
  const end = Array.from(prefix.getClientRects()).at(-1)?.right ?? layer.getBoundingClientRect().left
  const available =
    layer.getBoundingClientRect().right - end - parseFloat(getComputedStyle(layer).paddingRight)
  suffix.style.cssText =
    'display:inline-block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom'
  suffix.style.maxWidth = Math.max(0, available - hint.offsetWidth - 8) + 'px'
}
function listenForTyping(form: HTMLElement, signal: AbortSignal) {
  form.ownerDocument.addEventListener(
    'keydown',
    (e) => {
      if (!typing(e)) return
      const input = target(form, e)
      if (!input) return
      e.preventDefault()
      input.focus()
      write(input, e.key)
    },
    { signal },
  )
}
function render(form: HTMLElement, layer: HTMLElement, text: string) {
  const input = form.querySelector<HTMLElement>('.ak-box :is(' + editorSelector + ')')
  if (!input || !canPreview(input, form)) return hide(layer)
  draw(layer, input, text)
}
function canPreview(input: HTMLElement, form: HTMLElement) {
  if (form.querySelector('[data-suggestions]:not([hidden])')) return false
  return input !== form.ownerDocument.activeElement || atEnd(input)
}
function hide(layer: HTMLElement) {
  layer.removeAttribute('data-visible')
  layer.firstElementChild?.replaceChildren()
}
export function connectCompletion(form: HTMLElement) {
  const controller = new AbortController()
  const { signal } = controller
  function mount() {
    const layer = form.querySelector<HTMLElement>('.ak-completion')
    if (!layer || signal.aborted) return false
    bindCompletion(form, layer, signal)
    return true
  }
  if (!mount()) queueMicrotask(mount)
  return () => controller.abort()
}
function bindCompletion(form: HTMLElement, layer: HTMLElement, signal: AbortSignal) {
  let accepted: string | undefined
  let composing = false
  function refresh() {
    const text = form.dataset.suggestion
    if (!text || composing) return hide(layer)
    show(text)
  }
  function show(text: string) {
    if (text === accepted) return hide(layer)
    accepted = undefined
    render(form, layer, text)
  }
  form.addEventListener(
    'input',
    () => {
      accepted = undefined
    },
    { signal },
  )
  const key = completionKey(
    form,
    () => accepted,
    (text) => {
      accepted = text
      hide(layer)
    },
  )
  form.addEventListener('keydown', key, { signal })
  composition(form, signal, (value) => {
    composing = value
    refresh()
  })
  listenForTyping(form, signal)
  watch(form, refresh, signal)
  refresh()
  signal.addEventListener('abort', () => hide(layer))
}
function composition(form: HTMLElement, signal: AbortSignal, update: (active: boolean) => void) {
  form.addEventListener(
    'compositionstart',
    () => {
      update(true)
    },
    { signal },
  )
  form.addEventListener(
    'compositionend',
    () => {
      update(false)
    },
    { signal },
  )
}
function watch(form: HTMLElement, refresh: () => void, signal: AbortSignal) {
  const changes = new MutationObserver(refresh)
  changes.observe(form, {
    attributes: true,
    subtree: true,
    attributeFilter: ['data-suggestion', 'hidden', 'data-filled', 'data-size'],
  })
  const resize = new ResizeObserver(refresh)
  resize.observe(form)
  form.addEventListener(
    'scroll',
    (e) => {
      if (e.target === form.ownerDocument.activeElement) refresh()
    },
    { signal, capture: true },
  )
  for (const event of ['focusin', 'focusout', 'input'])
    form.addEventListener(event, refresh, { signal, capture: true })
  form.ownerDocument.addEventListener('selectionchange', refresh, { signal })
  signal.addEventListener('abort', () => {
    changes.disconnect()
    resize.disconnect()
  })
}

function completionKey(form: HTMLElement, previous: () => string | undefined, done: (value: string) => void) {
  function key(event: KeyboardEvent) {
    if (!accept(event)) return
    const input = completion(form)
    const text = form.dataset.suggestion
    if (!input) return
    insert(event, input, text)
  }
  function insert(event: KeyboardEvent, input: HTMLElement, text?: string) {
    if (!text || text === previous()) return
    event.preventDefault()
    write(input, text)
    done(text)
  }
  return key
}
