import { expect, vi } from 'vitest'
export async function verifyDrag(host: HTMLElement, choose: ReturnType<typeof vi.fn>, button: number) {
  await expect.poll(() => host.querySelector('[data-kit-menu-trigger]')).toBeTruthy()
  const trigger = host.querySelector<HTMLElement>('[data-kit-menu-trigger]')!
  const menu = host.querySelector<HTMLElement>('[role=menu]')!
  // Synthetic events lack a live device pointer. Dispatch to the captured target.
  const capture = vi.spyOn(trigger, 'setPointerCapture').mockImplementation(() => {})
  function pointer(type: string, clientX: number, clientY: number) {
    trigger.dispatchEvent(
      new PointerEvent(type, { clientX, clientY, isPrimary: true, pointerId: 1, button, bubbles: true }),
    )
  }
  try {
    pointer('pointerdown', 40, 42)
    pointer('pointermove', 56, 54)
    expect(menu.matches(':popover-open')).toBe(true)
    const item =
      menu.querySelectorAll<HTMLElement>('[role^=menuitem]')[
        menu.querySelectorAll('[role^=menuitem]').length - 1
      ]
    const { x, y, width, height } = item.getBoundingClientRect()
    pointer('pointermove', x + width / 2, y + height / 2)
    expect(document.activeElement).toBe(item)
    pointer('pointerup', x + width / 2, y + height / 2)
    expect(choose).toHaveBeenCalledOnce()
    expect(menu.matches(':popover-open')).toBe(false)
    expect(document.activeElement).toBe(trigger)
  } finally {
    capture.mockRestore()
  }
}

export function finger(target: Element) {
  return (type: string, over: Element, edge?: number, x?: number) => {
    const rect = over.getBoundingClientRect()
    const point = {
      clientX: rect.left + (x ?? rect.width / 2),
      clientY: rect.top + (edge ?? rect.height / 2),
    }
    const event = new Event('touch' + type, { bubbles: true, cancelable: true })
    Object.assign(event, { touches: [point], changedTouches: [point] })
    target.dispatchEvent(event)
    return event.defaultPrevented
  }
}
