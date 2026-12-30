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
      expect(tabs[2].querySelector('span > span > span')).toBeTruthy()
      expect(list.hasAttribute('data-after')).toBe(true)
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
  it('uses vertical navigation and dismisses the preview on Escape', async () => {
    const { host, tabs, list, card, dispose } = await fixture(mount)
    try {
      host.firstElementChild!.setAttribute('data-orientation', 'vertical')
      await expect
        .poll(() => list.querySelector('[role=tablist]')?.getAttribute('aria-orientation'))
        .toBe('vertical')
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
