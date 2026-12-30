import { classes } from './truncate.gen'
import './truncate.gen.css'
export { classes }

const fade = 'min(25%, var(--truncate-fade, 1.5em))'
function mask(root: HTMLElement, start: boolean, end: boolean) {
  root.style.maskImage = start || end ? gradient(root, start, end) : ''
}
function gradient(root: HTMLElement, start: boolean, end: boolean) {
  const direction = inlineEnd(root)
  const leading = start ? 'transparent, black ' + fade : 'black'
  const trailing = end ? 'black calc(100% - ' + fade + '), transparent' : 'black'
  return 'linear-gradient(to ' + direction + ', ' + leading + ', ' + trailing + ')'
}
function inlineEnd(root: HTMLElement) {
  return root.matches(':dir(rtl)') ? 'left' : 'right'
}

function play(root: HTMLElement, track: HTMLElement, text: HTMLElement) {
  const copy = document.createElement('span')
  copy.className = classes.copy
  copy.setAttribute('aria-hidden', 'true')
  copy.textContent = text.textContent
  track.append(copy)
  const previous = root.style.overflowX
  root.style.overflowX = 'hidden'
  root.scrollLeft = 0
  mask(root, true, true)
  const distance = text.getBoundingClientRect().left - copy.getBoundingClientRect().left
  const rate = parseFloat(getComputedStyle(root).getPropertyValue('--truncate-speed'))
  const speed = rate > 0 ? rate : 40
  const animation = track.animate(
    [{ transform: 'translateX(0)' }, { transform: 'translateX(' + distance + 'px)' }],
    {
      duration: (Math.abs(distance) * 1000) / speed,
      iterations: Infinity,
      easing: 'linear',
    },
  )
  return () => {
    animation.cancel()
    copy.remove()
    root.style.overflowX = previous
  }
}

function autoFocus(root: HTMLElement) {
  return !root.hasAttribute('tabindex') && !root.closest('button,a[href],[contenteditable=true],[tabindex]')
}

function shouldPlay(overflow: boolean, active: boolean, motion: MediaQueryList) {
  return overflow && active && !motion.matches
}

export function connectTruncate(root: HTMLElement) {
  const track = root.firstElementChild as HTMLElement
  const text = track.firstElementChild as HTMLElement
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const manage = autoFocus(root)
  let stop: (() => void) | undefined
  let active = false
  function edges() {
    if (stop) return
    const offset = Math.abs(root.scrollLeft)
    mask(root, offset > 0, offset < root.scrollWidth - root.clientWidth - 0.5)
  }
  function update() {
    stop?.()
    stop = undefined
    measure()
  }
  function measure() {
    const overflow = root.scrollWidth > root.clientWidth
    if (manage) setFocus(root, overflow)
    if (shouldPlay(overflow, active, motion)) stop = play(root, track, text)
    edges()
  }
  function set(next: boolean) {
    if (next === active) return
    active = next
    update()
  }
  const controller = new AbortController()
  listen(root, set, controller.signal)
  motion.addEventListener('change', update, { signal: controller.signal })
  root.addEventListener('scroll', edges, { signal: controller.signal })
  const disconnect = observe(root, text, update)
  update()
  return () => {
    controller.abort()
    disconnect()
    stop?.()
    root.style.maskImage = ''
    if (manage) root.removeAttribute('tabindex')
  }
}

function observe(root: HTMLElement, text: HTMLElement, update: () => void) {
  const resize = new ResizeObserver(update)
  resize.observe(root)
  resize.observe(text)
  const changes = new MutationObserver(update)
  changes.observe(text, { subtree: true, characterData: true, childList: true })
  return () => {
    resize.disconnect()
    changes.disconnect()
  }
}

function setFocus(root: HTMLElement, overflow: boolean) {
  if (overflow) root.tabIndex = 0
  else root.removeAttribute('tabindex')
}

function listen(root: HTMLElement, set: (active: boolean) => void, signal: AbortSignal) {
  root.addEventListener('pointerenter', (e) => set(e.pointerType !== 'touch'), { signal })
  root.addEventListener('pointerleave', () => set(root.matches(':focus-visible')), { signal })
  root.addEventListener('focus', () => set(root.matches(':focus-visible')), { signal })
  root.addEventListener('blur', () => set(root.matches(':hover')), { signal })
  root.addEventListener(
    'keydown',
    (e) => {
      if (['Escape', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) set(false)
    },
    { signal },
  )
  root.addEventListener('pointerdown', () => set(false), { signal })
}
