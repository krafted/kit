import { verifyDrag } from './drag-contract'
import { it, expect, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
type Mount = (el: HTMLElement, choose: () => void) => () => void
export function contextMenuTests(mount: Mount) {
  touchTests(mount)
  it('selects on secondary drag release', async () => {
    const host = document.body.appendChild(document.createElement('main'))
    const choose = vi.fn()
    const dispose = mount(host, choose)
    try {
      await verifyDrag(host, choose, 2)
    } finally {
      dispose()
      host.remove()
    }
  })
  it('opens at the pointer, keeps primary clicks free and accepts keyboard selection', async () => {
    const host = document.body.appendChild(document.createElement('main'))
    const choose = vi.fn()
    const dispose = mount(host, choose)
    try {
      await expect.poll(() => host.querySelector('[aria-expanded=false]')).toBeTruthy()
      const target = host.querySelector<HTMLElement>('[data-context-trigger]')!
      const panel = host.querySelector<HTMLElement>('[role=menu]')!
      await userEvent.click(target)
      expect(panel.matches(':popover-open')).toBe(false)
      const event = new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        clientX: 44,
        clientY: 50,
        button: 2,
      })
      target.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
      expect(panel.getBoundingClientRect().x).toBeCloseTo(44)
      expect(panel.getBoundingClientRect().y).toBeCloseTo(50)
      await userEvent.keyboard('{Escape}')
      expect(document.activeElement).toBe(target)
      await userEvent.keyboard('{Shift>}{F10}{/Shift}{Enter}')
      expect(choose).toHaveBeenCalledOnce()
      expect(panel.matches(':popover-open')).toBe(false)
    } finally {
      dispose()
      host.remove()
    }
  })
}

function touchTests(mount: Mount) {
  it('opens only after a stationary long press and stays open on release', async () => {
    const host = document.body.appendChild(document.createElement('main'))
    const choose = vi.fn()
    const dispose = mount(host, choose)
    try {
      await expect.poll(() => host.querySelector('[aria-expanded=false]')).toBeTruthy()
      const target = host.querySelector<HTMLElement>('[data-context-trigger]')!
      const panel = host.querySelector<HTMLElement>('[role=menu]')!
      function touch(type: string, clientY = 50) {
        target.dispatchEvent(
          new PointerEvent(type, {
            pointerType: 'touch',
            isPrimary: true,
            pointerId: 2,
            bubbles: true,
            clientX: 44,
            clientY,
          }),
        )
      }
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      for (const event of ['pointerup', 'pointermove', 'pointercancel']) {
        touch('pointerdown')
        touch(event, 80)
        vi.advanceTimersByTime(600)
        expect(panel.matches(':popover-open')).toBe(false)
      }
      touch('pointerdown')
      touch('pointermove', 52)
      vi.advanceTimersByTime(499)
      expect(panel.matches(':popover-open')).toBe(false)
      vi.advanceTimersByTime(1)
      touch('pointerup')
      expect(panel.matches(':popover-open')).toBe(true)
      expect(panel.getBoundingClientRect().x).toBeCloseTo(44)
      expect(choose).not.toHaveBeenCalled()
    } finally {
      vi.useRealTimers()
      dispose()
      host.remove()
    }
  })
}
