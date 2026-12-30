import '../../theme.css'
import { textTooltip } from '../tooltip/tooltip'
import { classes } from './truncate.gen'
import './truncate.gen.css'
export { classes }

// Like shadcn scroll-fade-x, shrink the mask as each edge approaches its boundary.
const fade = 'min(12%, var(--truncate-fade, 12px))'
function mask(root: HTMLElement, start: string, end: string) {
  const direction = root.matches(':dir(rtl)') ? 'left' : 'right'
  const leading = 'clamp(0px, ' + start + ', ' + fade + ')'
  const trailing = 'clamp(0px, ' + end + ', ' + fade + ')'
  root.style.maskImage = `linear-gradient(to ${direction}, transparent, black ${leading}, black calc(100% - ${trailing}), transparent)`
}

function scrollMask(root: HTMLElement) {
  const limit = root.scrollWidth - root.clientWidth
  if (!limit) {
    root.style.maskImage = ''
    return
  }
  const offset = Math.abs(root.scrollLeft)
  mask(root, offset + 'px', limit - offset + 'px')
}

function loopMask(root: HTMLElement, width: number, period: number, timing: KeyframeAnimationOptions) {
  const travel = 'var(--kit-truncate-offset)'
  const limit = width - root.clientWidth
  // Each edge crosses the original line, the gap, then the next copy.
  const start = `min(${travel}, ${width}px - ${travel})`
  const original = `calc(${limit}px - ${travel})`
  const repeat = `min(${travel} - ${period - root.clientWidth}px, ${period + limit}px - ${travel})`
  mask(root, start, `max(${original}, ${repeat})`)
  return root.animate(
    [{ '--kit-truncate-offset': '0px' }, { '--kit-truncate-offset': period + 'px' }],
    timing,
  )
}

function play(root: HTMLElement, track: HTMLElement, text: HTMLElement) {
  const copy = document.createElement('span')
  copy.className = classes.copy ?? ''
  copy.setAttribute('aria-hidden', 'true')
  copy.textContent = text.textContent
  track.append(copy)
  const previous = root.style.overflowX
  root.style.overflowX = 'hidden'
  root.scrollLeft = 0
  const distance = text.getBoundingClientRect().left - copy.getBoundingClientRect().left
  const rate = parseFloat(getComputedStyle(root).getPropertyValue('--truncate-speed'))
  const speed = rate > 0 ? rate : 40
  const timing = { duration: (Math.abs(distance) * 1000) / speed, iterations: Infinity, easing: 'linear' }
  const reveal = loopMask(root, text.getBoundingClientRect().width, Math.abs(distance), timing)
  const animation = track.animate(
    [{ transform: 'translateX(0)' }, { transform: 'translateX(' + distance + 'px)' }],
    timing,
  )
  return () => {
    animation.cancel()
    reveal.cancel()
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

function marquee(root: HTMLElement) {
  const track = root.firstElementChild as HTMLElement
  const text = track.firstElementChild as HTMLElement
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const manage = autoFocus(root)
  let stop: (() => void) | undefined
  let active = false
  function edges() {
    if (stop) return
    scrollMask(root)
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

export type TruncateOptions = {
  variant?: 'fade' | 'ellipsis'
  position?: 'start' | 'middle' | 'end'
}

export function connectTruncate(root: HTMLElement) {
  function connect() {
    if (root.dataset.truncateVariant !== 'ellipsis') return marquee(root)
    return ellipsis(root)
  }
  let release = connect()
  const changes = new MutationObserver(() => {
    release()
    release = connect()
  })
  changes.observe(root, { attributeFilter: ['data-truncate-variant', 'data-truncate-position'] })
  return () => {
    changes.disconnect()
    release()
  }
}

function ellipsis(root: HTMLElement) {
  const track = root.firstElementChild as HTMLElement
  const source = track.firstElementChild as HTMLElement
  const center = root.dataset.truncatePosition === 'middle' ? middle(root) : undefined
  const manage = autoFocus(root)
  const trigger = root.closest<HTMLElement>('button,a[href],[tabindex]') ?? root
  let hint: ReturnType<typeof textTooltip> | undefined
  function clear() {
    hint?.release()
    hint = undefined
    if (manage) root.removeAttribute('tabindex')
  }
  function overflows() {
    center?.update()
    return center ? source.offsetWidth > root.clientWidth : track.scrollWidth > track.clientWidth
  }
  function update() {
    if (!overflows()) return clear()
    if (hint) return hint.update(source.textContent)
    show()
  }
  function show() {
    if (root.closest('[data-kit-tip-trigger]')) return
    if (manage) root.tabIndex = 0
    hint = textTooltip(trigger, source.textContent)
  }
  const disconnect = observe(root, source, update)
  document.fonts.addEventListener('loadingdone', update)
  // The first resize notification runs after any explicit Tooltip has attached.
  return () => {
    document.fonts.removeEventListener('loadingdone', update)
    disconnect()
    center?.release()
    clear()
  }
}

function middle(root: HTMLElement) {
  const track = root.firstElementChild as HTMLElement
  const source = track.firstElementChild as HTMLElement
  const label = document.createElement('span')
  label.setAttribute('aria-hidden', 'true')
  label.className = classes.label ?? ''
  let measure: typeof import('@chenglou/pretext') | undefined
  let disposed = false
  function update() {
    if (!measure) return
    const width = root.clientWidth
    if (source.offsetWidth <= width) return restore()
    render(measure, width)
  }
  function render(engine: typeof import('@chenglou/pretext'), width: number) {
    const text = source.textContent
    const style = getComputedStyle(source)
    const font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ')
    const options = { letterSpacing: parseFloat(style.letterSpacing) || 0 }
    const { prepare, measureNaturalWidth } = engine
    label.textContent = fit(
      text,
      (candidate) => measureNaturalWidth(prepare(candidate, font, options)) <= width,
    )
    source.style.opacity = '0'
    if (!label.parentNode) track.append(label)
  }
  function restore() {
    source.style.opacity = ''
    label.remove()
  }
  void import('@chenglou/pretext').then((module) => {
    if (disposed) return
    measure = module
    update()
  })
  return {
    update,
    release() {
      disposed = true
      restore()
    },
  }
}

let segments: Intl.Segmenter | undefined
function graphemes(text: string) {
  segments ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  return Array.from(segments.segment(text), (part) => part.segment)
}

function fit(text: string, fits: (candidate: string) => boolean) {
  const chars = graphemes(text)
  function shorten(count: number) {
    const left = Math.floor(count / 2)
    return chars.slice(0, left).join('') + '…' + chars.slice(chars.length - count + left).join('')
  }
  let low = 0
  let high = chars.length - 1
  while (low < high) {
    const count = Math.ceil((low + high) / 2)
    if (fits(shorten(count))) low = count
    else high = count - 1
  }
  return shorten(low)
}
