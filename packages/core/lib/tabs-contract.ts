import { finger } from './drag-contract'
import { it, expect, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
type Mount = (host: HTMLElement, change: (value: string) => void, close: () => void) => () => void
async function fixture(mount: Mount) {
  const host = document.body.appendChild(document.createElement('div'))
  host.style.width = '200px'
  const change = vi.fn(),
    close = vi.fn()
  const release = mount(host, change, close)
  await expect.poll(() => host.querySelector('[aria-selected=true]')).toBeTruthy()
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role=tab]')
  const list = host.querySelector<HTMLElement>('[data-tabs-list]')!
  const card = host.querySelector<HTMLElement>('[role=tooltip]')!
  const panels = host.querySelectorAll<HTMLElement>('[role=tabpanel]')
  return {
    host,
    list,
    tabs,
    card,
    panels,
    change,
    close,
    dispose() {
      release()
      host.remove()
    },
  }
}
export function tabsTests(mount: Mount) {
  swipeTest(mount)
  dragTest(mount)
  orderTests(mount)
  highlightTest(mount)
  removalTest(mount)
  singleTabTest(mount)
  underlineTest(mount)
  navigationTests(mount)
  verticalTests(mount)
  overscrollTests(mount)
}
function overscrollTests(mount: Mount) {
  it.each(['ltr', 'rtl'])('clears the leading mask and arrow during %s rubber-banding', async (dir) => {
    const { list, dispose } = await fixture(mount)
    try {
      list.dir = dir
      const sign = dir === 'rtl' ? -1 : 1
      const previous = list.parentElement!.querySelector<HTMLElement>('[data-tabs-scroll=previous]')!
      // A scrollLeft assignment is clamped by the browser. Simulate WebKit's live touch readings.
      function drag(offset: number) {
        Object.defineProperty(list, 'scrollLeft', { configurable: true, value: offset * sign })
        list.dispatchEvent(new Event('scroll'))
      }
      drag(20)
      expect(list.hasAttribute('data-before')).toBe(true)
      expect(previous.offsetWidth).toBeGreaterThan(0)
      drag(-16.5)
      expect(list.hasAttribute('data-before')).toBe(false)
      expect(previous.offsetWidth).toBe(0)
      expect(list.hasAttribute('data-after')).toBe(true)
      drag(list.scrollWidth - list.clientWidth + 20)
      expect(list.hasAttribute('data-after')).toBe(false)
      expect(list.hasAttribute('data-before')).toBe(true)
    } finally {
      dispose()
    }
  })
}
function navigationTests(mount: Mount) {
  it('links panels, skips disabled tabs, wraps and handles close requests', async () => {
    const { tabs, list, panels, change, close, dispose } = await fixture(mount)
    try {
      expect(list.querySelector('[role=tablist]')?.getAttribute('aria-owns')).toBe(
        Array.from(tabs, (tab) => tab.id).join(' '),
      )
      expect(tabs[2].getAttribute('aria-keyshortcuts')).toBe('Delete')
      expect(tabs[0].tabIndex).toBe(0)
      expect(tabs[0].getAttribute('aria-controls')).toBe(panels[0].id)
      expect(panels[0].getAttribute('aria-labelledby')).toBe(tabs[0].id)
      expect(tabs[2].querySelector(':is(span,kit-truncate) > span > span')).toBeTruthy()
      expect(list.hasAttribute('data-after')).toBe(true)
      checkScrollButton(list)
      tabs[0].focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(tabs[2])
      expect(change).toHaveBeenCalledWith('notes')
      expect(panels[0].hidden).toBe(true)
      expect(panels[1].hidden).toBe(false)
      expect(list.scrollLeft).toBeGreaterThan(0)
      await userEvent.keyboard('{Delete}')
      expect(close).toHaveBeenCalledOnce()
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(tabs[0])
    } finally {
      dispose()
    }
  })
}
function verticalTests(mount: Mount) {
  it('uses vertical navigation and dismisses the preview on Escape', async () => {
    const { host, tabs, list, card, dispose } = await fixture(mount)
    try {
      host.firstElementChild!.setAttribute('data-orientation', 'vertical')
      await expect
        .poll(() => list.querySelector('[role=tablist]')?.getAttribute('aria-orientation'))
        .toBe('vertical')
      list.style.setProperty('--tabs-height', '84px')
      await expect.poll(() => list.hasAttribute('data-after')).toBe(true)
      checkScrollButton(list, true)
      tabs[0].focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(tabs[0])
      await userEvent.keyboard('{ArrowDown}')
      expect(document.activeElement).toBe(tabs[2])
      await userEvent.hover(tabs[2])
      await expect.poll(() => card.matches(':popover-open')).toBe(true)
      expect(tabs[2].getAttribute('aria-describedby')).toContain(card.id)
      await userEvent.keyboard('{Escape}')
      expect(card.matches(':popover-open')).toBe(false)
    } finally {
      dispose()
    }
  })
}

function singleTabTest(mount: Mount) {
  it('fits a lone tab without a fade or marquee and keeps its width on hover', async () => {
    const { tabs, list, dispose } = await fixture(mount)
    try {
      tabs[1].style.display = 'none'
      tabs[2].parentElement!.style.display = 'none'
      const label = tabs[0].firstElementChild as HTMLElement
      const width = list.getBoundingClientRect().width
      expect(label.scrollWidth).toBe(label.clientWidth)
      await userEvent.hover(label)
      expect(label.style.maskImage).toBe('')
      expect(label.querySelector('[aria-hidden=true]')).toBeNull()
      expect(list.getBoundingClientRect().width).toBe(width)
    } finally {
      dispose()
    }
  })
}

function checkScrollButton(list: HTMLElement, vertical = false) {
  const button = list.parentElement!.querySelector('[data-tabs-scroll=next]')!.getBoundingClientRect()
  const strip = list.getBoundingClientRect()
  expect(button.width).toBeGreaterThanOrEqual(24)
  expect(button.width).toBe(button.height)
  const center = (r: DOMRect) => (vertical ? r.left + r.width / 2 : r.top + r.height / 2)
  expect(center(button)).toBeCloseTo(center(strip), 1)
}
function underlineTest(mount: Mount) {
  it('includes the count in the description and moves the line with the active item', async () => {
    const { host, list, tabs, dispose } = await fixture(mount)
    try {
      host.style.width = '600px'
      host.style.setProperty('--tabs-width', '480px')
      const badge = list.querySelector<HTMLElement>('[data-tabs-badge]')!
      expect(list.hasAttribute('data-indicator')).toBe(true)
      expect(badge.textContent).toBe('17')
      expect(getComputedStyle(badge).fontVariantNumeric).toBe('tabular-nums')
      expect(tabs[2].getAttribute('aria-describedby')).toContain(badge.id)
      const offset = () => list.style.getPropertyValue('--tabs-offset')
      const before = offset()
      await userEvent.click(badge)
      expect(tabs[2].getAttribute('aria-selected')).toBe('true')
      const item = badge.parentElement!
      const length = () => Number(list.style.getPropertyValue('--tabs-length'))
      expect(offset()).not.toBe(before)
      expect(document.activeElement).toBe(tabs[2])
      expect(list.hasAttribute('data-slide')).toBe(true)
      expect(offset()).toBe(item.offsetLeft + 'px')
      expect(length()).toBe(item.offsetWidth)
      const width = item.offsetWidth
      badge.textContent = '100'
      expect(item.offsetWidth).toBeGreaterThan(width)
      await expect.poll(length).toBe(item.offsetWidth)
      host.firstElementChild!.setAttribute('data-tabs-variant', 'default')
      await expect.poll(() => list.hasAttribute('data-indicator')).toBe(false)
    } finally {
      dispose()
    }
  })
}

function removalTest(mount: Mount) {
  it('clears overflow when the last wide underline tab is closed', async () => {
    const { tabs, list, dispose } = await fixture(mount)
    const item = tabs[2].parentElement!
    try {
      tabs[1].style.display = 'none'
      tabs[2].click()
      expect(list.hasAttribute('data-slide')).toBe(true)
      item.remove()
      await expect.poll(() => tabs[0].getAttribute('aria-selected')).toBe('true')
      expect(list.hasAttribute('data-slide')).toBe(false)
      expect(list.hasAttribute('data-before')).toBe(false)
      expect(list.hasAttribute('data-after')).toBe(false)
      expect(list.scrollWidth).toBe(list.clientWidth)
    } finally {
      list.append(item)
      dispose()
    }
  })
}

function highlightTest(mount: Mount) {
  it('moves the hover highlight independently of selection without adding overflow', async () => {
    const { host, list, tabs, dispose, change } = await fixture(mount)
    try {
      host.style.width = '600px'
      const strip = list.parentElement!
      const point = (tab: HTMLElement) =>
        tab.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }))
      expect(getComputedStyle(tabs[0]).paddingInline).toBe('0px')
      point(tabs[0])
      expect(strip.hasAttribute('data-highlight')).toBe(true)
      expect(strip.style.getPropertyValue('--hover-left')).toBe('0px')
      expect(new DOMMatrix(getComputedStyle(strip, '::before').transform).m41).toBe(-9)
      point(tabs[2])
      expect(parseFloat(strip.style.getPropertyValue('--hover-left'))).toBeGreaterThan(0)
      expect(tabs[0].ariaSelected).toBe('true')
      expect(change).not.toHaveBeenCalled()
      expect(list.scrollWidth).toBe(list.clientWidth)
      point(tabs[1])
      expect(strip.hasAttribute('data-highlight')).toBe(false)
      point(tabs[0])
      list.dispatchEvent(new PointerEvent('pointerleave'))
      expect(strip.hasAttribute('data-highlight')).toBe(false)
    } finally {
      dispose()
    }
  })
}

function orderTests(mount: Mount) {
  it('orders tabs by value and keeps selection while reordering from the keyboard', async () => {
    const { host, tabs, list, change, dispose } = await fixture(mount)
    try {
      const root = host.querySelector<HTMLElement>('[data-tabs]')!
      const owner = list.querySelector('[role=tablist]')!
      root.dataset.reorderable = 'true'
      root.dataset.order = JSON.stringify(['missing', 'notes', 'files'])
      const ids = () => owner.getAttribute('aria-owns')
      await expect.poll(ids).toBe([tabs[2].id, tabs[0].id, tabs[1].id].join(' '))
      tabs[0].focus()
      await userEvent.keyboard('{Alt>}{Shift>}{ArrowLeft}{/Shift}{/Alt}')
      expect(root.dataset.localOrder).toBeUndefined()
      delete root.dataset.order
      root.dataset.defaultOrder = JSON.stringify(['notes', 'files'])
      await userEvent.keyboard('{Alt>}{Shift>}{ArrowLeft}{/Shift}{/Alt}')
      await expect.poll(ids).toBe([tabs[0].id, tabs[2].id, tabs[1].id].join(' '))
      expect(change).not.toHaveBeenCalled()
      expect(tabs[0].getAttribute('aria-selected')).toBe('true')
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(tabs[2])
    } finally {
      dispose()
    }
  })
}

function dragTest(mount: Mount) {
  it('scrolls on a held drag at the edge and restores the order on cancellation', async () => {
    const { host, tabs, list, change, dispose } = await fixture(mount)
    try {
      const root = host.querySelector<HTMLElement>('[data-tabs]')!
      root.dataset.reorderable = 'true'
      await Promise.resolve()
      const touch = finger(tabs[0])
      touch('start', tabs[0])
      await expect.poll(() => list.hasAttribute('data-dragging')).toBe(true)
      expect(touch('move', list, 10, list.clientWidth - 2)).toBe(true)
      await expect.poll(() => list.scrollLeft).toBeGreaterThan(20)
      touch('cancel', list)
      expect(list.hasAttribute('data-dragging')).toBe(false)
      expect(root.dataset.localOrder).toBeUndefined()
      expect(change).not.toHaveBeenCalled()
    } finally {
      dispose()
    }
  })
}

function swipeTest(mount: Mount) {
  it('shows the preview only when swiping into the list and closes it on release', async () => {
    const { host, tabs, card, change, dispose } = await fixture(mount)
    try {
      host.style.width = '650px'
      const open = () => card.matches(':popover-open')
      const direct = finger(tabs[0])
      direct('start', tabs[0])
      direct('move', tabs[2])
      await new Promise(requestAnimationFrame)
      expect(open()).toBe(false)
      direct('end', tabs[2])
      const swipe = finger(host)
      swipe('start', host)
      expect(swipe('move', tabs[2])).toBe(false)
      await expect.poll(open).toBe(true)
      swipe('end', tabs[2])
      expect(open()).toBe(false)
      expect(change).not.toHaveBeenCalled()
    } finally {
      dispose()
    }
  })
}
