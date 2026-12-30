type Axis = 'x' | 'y'
type Actions = {
  step: (direction: number) => void
  close: () => void
  zoomed: () => boolean
  reduced: () => boolean
}

function direction(x: number, y: number): Axis | undefined {
  if (Math.hypot(x, y) < 9) return
  return Math.abs(x) > Math.abs(y) ? 'x' : 'y'
}

function committed(distance: number, extent: number, elapsed: number) {
  const threshold = Math.min(110, extent * 0.2)
  return distance >= threshold || (distance >= 35 && distance / elapsed > 0.55)
}

function neighbor(dialog: HTMLElement, by: number) {
  const buttons = Array.from(dialog.querySelectorAll('.lb-strip button'))
  const index = buttons.findIndex((button) => button.hasAttribute('aria-current'))
  const next = buttons[(index + by + buttons.length) % buttons.length]
  const preview = next.firstElementChild!.cloneNode(false) as HTMLElement
  preview.className = 'lb-neighbor'
  preview.setAttribute('aria-hidden', 'true')
  preview.style.transform = 'translateX(' + by * dialog.clientWidth + 'px)'
  return preview
}

function slide(stage: HTMLElement, dialog: HTMLElement, x: number) {
  const by = -Math.sign(x)
  const preview = stage.querySelector<HTMLElement>('.lb-neighbor')
  if (preview?.dataset.offset !== String(by)) {
    removePreview(stage)
    const next = neighbor(dialog, by)
    next.dataset.offset = String(by)
    stage.append(next)
  }
  const shift = Math.max(-dialog.clientWidth, Math.min(dialog.clientWidth, x))
  stage.style.transform = 'translate3d(' + shift + 'px,0,0)'
}

function pull(stage: HTMLElement, dialog: HTMLElement, y: number) {
  const progress = Math.min(1, y / (dialog.clientHeight * 0.45))
  stage.style.transform = 'translate3d(0,' + y + 'px,0) scale(' + (1 - progress * 0.25) + ')'
  dialog.style.setProperty('--lb-shade', String(1 - progress * 0.8))
}

function settle(stage: HTMLElement, by: number, actions: Actions) {
  const dialog = stage.parentElement!
  const end = 'translate3d(' + -by * dialog.clientWidth + 'px,0,0)'
  function finish() {
    stage.style.transform = ''
    if (by) actions.step(by)
    else removePreview(stage)
  }
  if (actions.reduced() || !stage.style.transform) {
    finish()
    return
  }
  const animation = stage.animate([{ transform: stage.style.transform }, { transform: end }], {
    duration: 190,
    easing: 'cubic-bezier(.2,.75,.25,1)',
  })
  animation.onfinish = finish
  return animation
}

function removePreview(stage: HTMLElement) {
  stage.querySelector('.lb-neighbor')?.remove()
}
function horizontal(axis: Axis, dialog: HTMLElement, x: number, elapsed: number) {
  return axis === 'x' ? step(dialog, x, elapsed) : 0
}
function step(dialog: HTMLElement, x: number, elapsed: number) {
  if (dialog.hasAttribute('data-single')) return 0
  return committed(Math.abs(x), dialog.clientWidth, elapsed) ? -Math.sign(x) : 0
}
function suppressClick(stage: HTMLElement, dragged: () => boolean) {
  stage.addEventListener(
    'click',
    (e) => {
      if (!dragged()) return
      e.preventDefault()
      e.stopImmediatePropagation()
    },
    true,
  )
}
function draw(stage: HTMLElement, axis: Axis, x: number, y: number) {
  const dialog = stage.parentElement!
  if (axis === 'y') pull(stage, dialog, Math.max(0, y))
  else if (!dialog.hasAttribute('data-single')) slide(stage, dialog, x)
}
function release(stage: HTMLElement, actions: Actions, axis: Axis, start: PointerEvent, end: PointerEvent) {
  const elapsed = Math.max(1, end.timeStamp - start.timeStamp)
  const dialog = stage.parentElement!
  if (axis === 'y' && committed(end.clientY - start.clientY, dialog.clientHeight, elapsed)) {
    actions.close()
    return
  }
  dialog.style.removeProperty('--lb-shade')
  const by = horizontal(axis, dialog, end.clientX - start.clientX, elapsed)
  return settle(stage, by, actions)
}
export function swipe(stage: HTMLElement, actions: Actions) {
  const dialog = stage.parentElement!
  let start: PointerEvent | undefined
  let axis: Axis | undefined
  let animation: Animation | undefined
  function reset() {
    animation?.cancel()
    stage.style.transform = ''
    removePreview(stage)
    dialog.style.removeProperty('--lb-shade')
    axis = undefined
    start = undefined
  }
  function down(e: PointerEvent) {
    reset()
    if (e.pointerType === 'touch' && !actions.zoomed()) start = e
  }
  function move(e: PointerEvent) {
    if (!start) return false
    const x = e.clientX - start.clientX
    const y = e.clientY - start.clientY
    axis ??= direction(x, y)
    render(x, y)
    return true
  }
  function render(x: number, y: number) {
    if (!axis || actions.reduced()) return
    draw(stage, axis, x, y)
  }
  function end(e: PointerEvent) {
    if (!start) return
    const first = start
    start = undefined
    if (axis) animation = release(stage, actions, axis, first, e)
  }
  suppressClick(stage, () => !!axis)
  return { down, move, end, reset }
}
