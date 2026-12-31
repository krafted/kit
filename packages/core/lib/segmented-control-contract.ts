import { expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import axe from 'axe-core'
type Mount = (host: HTMLElement, change: (value: string) => void) => () => void
async function fixture(mount: Mount) {
  const host = document.body.appendChild(document.createElement('main'))
  const change = vi.fn()
  const dispose = mount(host, change)
  await expect.poll(() => host.querySelector('[data-highlight]')).toBeTruthy()
  const root = host.querySelector<HTMLElement>('[role=radiogroup]')!
  const items = [...root.querySelectorAll('button')]
  const active = () => root.querySelector<HTMLButtonElement>('[aria-checked=true]')?.value
  return {
    root,
    items,
    change,
    active,
    dispose() {
      dispose()
      host.remove()
    },
  }
}
export function segmentTests(mount: Mount) {
  slideTests(mount)
  it('cycles enabled items, preserves tab order and names the radio group', async () => {
    const { root, items, active, change, dispose } = await fixture(mount)
    try {
      expect(active()).toBe('a')
      items[0].focus()
      await userEvent.keyboard('{ArrowLeft}')
      expect(document.activeElement).toBe(items[2])
      expect(active()).toBe('c')
      expect(change).toHaveBeenCalledWith('c')
      items[1].click()
      expect(change).toHaveBeenCalledTimes(1)
      await userEvent.keyboard('{ArrowRight}')
      expect(active()).toBe('a')
      expect(items.map((i) => i.tabIndex)).toEqual([0, -1, -1])
      expect((await axe.run(root)).violations.map((v) => v.id)).toEqual([])
    } finally {
      dispose()
    }
  })
  it('keeps one pixel on each side of the highlight and previews without committing', async () => {
    const { root, items, change, active, dispose } = await fixture(mount)
    try {
      const [first, second] = items.map((i) => i.getBoundingClientRect())
      const bounds = root.getBoundingClientRect()
      expect(first.left - bounds.left - root.clientLeft).toBe(1)
      expect(first.top - bounds.top - root.clientTop).toBe(1)
      expect(second.left - first.right).toBe(1)
      const x = () => root.style.getPropertyValue('--segment-x')
      const before = x()
      items[2].dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }))
      expect(x()).toBe(before)
      expect(root.style.getPropertyValue('--preview-x')).not.toBe(before)
      expect(getComputedStyle(root, '::after').opacity).toBe('0.5')
      expect(active()).toBe('a')
      expect(change).not.toHaveBeenCalled()
      root.dispatchEvent(new PointerEvent('pointerleave'))
      expect(root.hasAttribute('data-preview-segment')).toBe(false)
      expect(x()).toBe(before)
    } finally {
      dispose()
    }
  })
}
function pointer(item: HTMLElement, type: string, pointerType = 'touch') {
  const { left, width } = item.getBoundingClientRect()
  item.dispatchEvent(
    new PointerEvent(type, {
      pointerType,
      isPrimary: true,
      clientX: left + width / 2,
      bubbles: true,
    }),
  )
}
function slideTests(mount: Mount) {
  it.each(['mouse', 'touch'])(
    '%s slides across disabled choices and commits once on release',
    async (kind) => {
      const send = (item: HTMLElement, type: string) => pointer(item, type, kind)
      const { root, items, change, active, dispose } = await fixture(mount)
      try {
        send(items[1], 'pointerdown')
        expect(root.hasAttribute('data-lifted')).toBe(false)
        send(items[0], 'pointerdown')
        const x = () => root.style.getPropertyValue('--slide-x')
        const start = x()
        expect(start).toBeTruthy()
        send(items[1], 'pointermove')
        expect(x()).not.toBe(start)
        send(items[2], 'pointermove')
        expect(active()).toBe('a')
        expect(change).not.toHaveBeenCalled()
        send(items[2], 'pointerup')
        expect(active()).toBe('c')
        expect(change).toHaveBeenCalledExactlyOnceWith('c')
        expect(root.hasAttribute('data-lifted')).toBe(false)
      } finally {
        dispose()
      }
    },
  )
  it('restores selection on cancellation and preserves scrolling on narrow tracks', async () => {
    const { root, items, change, active, dispose } = await fixture(mount)
    try {
      root.dir = 'rtl'
      pointer(items[0], 'pointerdown')
      pointer(items[2], 'pointermove')
      pointer(items[2], 'pointercancel')
      expect(root.hasAttribute('data-lifted')).toBe(false)
      expect(active()).toBe('a')
      expect(change).not.toHaveBeenCalled()
      root.style.width = '42px'
      await expect.poll(() => getComputedStyle(root).overflowX).toBe('auto')
      pointer(items[0], 'pointerdown')
      expect(root.hasAttribute('data-lifted')).toBe(false)
    } finally {
      dispose()
    }
  })
}
