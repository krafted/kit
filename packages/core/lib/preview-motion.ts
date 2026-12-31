export type Handoff = { rect: DOMRect; label: HTMLElement }
function nearby(from: Handoff | undefined, to: DOMRect): from is Handoff {
  return !!from && Math.hypot(from.rect.x - to.x, from.rect.y - to.y) <= 320
}
export function snapshot(tip: HTMLElement) {
  const active = tip.querySelector<HTMLElement>(':scope > :is([data-tip-label],[data-preview-label])')!
  const previous = tip.querySelector<HTMLElement>(':scope > [data-outgoing]')
  const visible = previous && Number(getComputedStyle(active).opacity) < 0.5 ? previous : active
  const label = visible.cloneNode(true) as HTMLElement
  label.dataset.outgoing = ''
  label.inert = true
  label.setAttribute('aria-hidden', 'true')
  label.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'))
  return { label, rect: tip.getBoundingClientRect() }
}
// Measure at the final coordinates before starting any movement. The current
// visual rectangle also makes an interrupted handoff the next starting point.
export function reveal(tip: HTMLElement, from?: Handoff) {
  const to = tip.getBoundingClientRect()
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (!nearby(from, to))
    return tip.animate(
      [
        { scale: '.94', opacity: 0 },
        { scale: '1', opacity: 1 },
      ],
      { duration: 130, easing: 'ease-out' },
    )
  return slide(tip, from, to)
}
const duration = 200
function crossfade(tip: HTMLElement, old: HTMLElement) {
  const next = tip.querySelector<HTMLElement>(':scope > :is([data-tip-label],[data-preview-label])')!
  tip.append(old)
  const fade = [{ opacity: 0 }, { opacity: 0, offset: 0.32 }, { opacity: 1, offset: 0.68 }, { opacity: 1 }]
  const incoming = next.animate(fade, duration)
  const outgoing = old.animate(fade, { duration, direction: 'reverse', fill: 'forwards' })
  return () => {
    old.remove()
    outgoing.cancel()
    incoming.cancel()
  }
}
// Move the center independently of the width. Both labels fit at full size
// during the overlap, even when moving from a long label to a short one.
function centered(rect: DOMRect, to: DOMRect) {
  const x = rect.left + rect.width / 2 - to.left
  const y = rect.top + rect.height / 2 - to.top
  const left = 'clamp(' + (8 - to.left) + 'px,' + x + 'px - 50%,' + (innerWidth - 8 - to.left) + 'px - 100%)'
  return 'translate(' + left + ',calc(' + y + 'px - 50%))'
}
function slide(tip: HTMLElement, previous: Handoff, to: DOMRect) {
  const from = previous.rect
  const release = crossfade(tip, previous.label)
  const full = {
    width: Math.max(from.width, to.width) + 'px',
    height: Math.max(from.height, to.height) + 'px',
  }
  const animation = tip.animate(
    [
      {
        transform: centered(from, to),
        width: from.width + 'px',
        height: from.height + 'px',
        easing: 'cubic-bezier(.25,.65,.4,1)',
      },
      { ...full, offset: 0.32 },
      { ...full, offset: 0.68, easing: 'ease-in-out' },
      { transform: centered(to, to), width: to.width + 'px', height: to.height + 'px' },
    ],
    duration,
  )
  animation.finished.then(release, release)
  return animation
}
