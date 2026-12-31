import { expect, it, vi } from 'vitest'
import { userEvent, page } from 'vitest/browser'
type Mount = (host: HTMLElement, action: (text: string) => void) => () => void
function select(node: Element) {
  const range = document.createRange()
  range.selectNodeContents(node)
  const selection = window.getSelection()!
  selection.removeAllRanges()
  selection.addRange(range)
  document.dispatchEvent(new Event('selectionchange'))
}
async function fixture(mount: Mount) {
  const host = document.body.appendChild(document.createElement('div'))
  host.style.cssText = 'padding:100px 0;text-align:center;color-scheme:dark'
  const action = vi.fn()
  const release = mount(host, action)
  await expect.poll(() => host.querySelector('p')).toBeTruthy()
  const toolbar = host.querySelector<HTMLElement>('[role=toolbar]')!
  const passage = host.querySelector('p')!
  const controls = toolbar.querySelectorAll('button')
  const open = () => toolbar.matches(':popover-open')
  function dispose() {
    window.getSelection()?.removeAllRanges()
    release()
    host.remove()
  }
  return { host, action, toolbar, passage, controls, open, dispose }
}
export function selectionTests(mount: Mount) {
  magnifierTest(mount)
  it('scopes selections and preserves the selected text for a Button action', async () => {
    const { host, action, toolbar, passage, controls, open, dispose } = await fixture(mount)
    try {
      expect(open()).toBe(false)
      const outside = host.appendChild(document.createElement('span'))
      outside.textContent = 'Outside'
      select(outside)
      expect(open()).toBe(false)
      select(passage)
      await expect.poll(open).toBe(true)
      expect(toolbar.classList.contains('kit-glass-panel')).toBe(true)
      expect(getComputedStyle(toolbar).boxShadow).not.toContain('inset')
      expect(toolbar.dataset.placement).toBe('top')
      expect(controls[0].dataset.slot).toBe('button')
      const touch = matchMedia('(pointer: coarse)').matches
      expect(getComputedStyle(toolbar).padding).toBe(touch ? '4px' : '3px')
      expect(controls[0].offsetHeight).toBe(touch ? 28 : 22)
      expect(getComputedStyle(toolbar).borderRadius).toBe('999px')
      expect(getComputedStyle(controls[0]).borderRadius).toBe('999px')
      expect(getComputedStyle(controls[1], '::before').width).toBe('1px')
      controls[1].click()
      expect(action).not.toHaveBeenCalled()
      await userEvent.click(controls[0])
      expect(action).toHaveBeenCalledExactlyOnceWith('Selected words')
      expect(open()).toBe(false)
    } finally {
      dispose()
    }
  })
  keyboardTest(mount)
}
function placementTests(mount: Mount) {
  it('tracks side and align changes and closes on a collapsed selection', async () => {
    const { toolbar, passage, open, dispose } = await fixture(mount)
    try {
      select(passage)
      await expect.poll(open).toBe(true)
      toolbar.dataset.side = 'bottom'
      toolbar.dataset.align = 'start'
      await expect.poll(() => toolbar.dataset.placement).toBe('bottom')
      expect(parseFloat(getComputedStyle(toolbar).top)).toBeCloseTo(
        passage.getBoundingClientRect().bottom + 10,
        0,
      )
      expect(parseFloat(getComputedStyle(toolbar).left)).toBeGreaterThanOrEqual(8)
      window.getSelection()?.collapse(passage, 0)
      await expect.poll(open).toBe(false)
    } finally {
      dispose()
    }
  })
}

function rowTests(mount: Mount) {
  it('handles a native triple click without including hidden toolbar text', async () => {
    const { host, passage, open, action, controls, dispose } = await fixture(mount)
    try {
      const outside = host.appendChild(document.createElement('button'))
      outside.textContent = 'Outside'
      await page.elementLocator(passage).tripleClick()
      await expect.poll(open).toBe(true)
      await userEvent.click(controls[0])
      expect(action).toHaveBeenCalledExactlyOnceWith('Selected words')
    } finally {
      dispose()
    }
  })
  it('rejects a selection extending into text outside the group', async () => {
    const { host, passage, open, dispose } = await fixture(mount)
    try {
      const outside = host.appendChild(document.createTextNode('Outside'))
      window.getSelection()!.setBaseAndExtent(passage, 0, outside, 3)
      document.dispatchEvent(new Event('selectionchange'))
      expect(open()).toBe(false)
    } finally {
      dispose()
    }
  })
}

function magnifierTest(mount: Mount) {
  it('waits for native touch selection to finish without intercepting it', async () => {
    const { passage, open, dispose } = await fixture(mount)
    try {
      expect(getComputedStyle(passage).userSelect).not.toBe('none')
      const touch = (type: string) =>
        passage.dispatchEvent(
          Object.assign(new Event(type, { bubbles: true, cancelable: true }), { touches: [] }),
        )
      expect(touch('touchstart')).toBe(true)
      select(passage)
      expect(open()).toBe(false)
      expect(touch('touchend')).toBe(true)
      expect(open()).toBe(true)
    } finally {
      dispose()
    }
  })
}

function keyboardTest(mount: Mount) {
  it('uses arrow keys, skips disabled buttons and dismisses on Escape', async () => {
    const { controls, passage, open, dispose } = await fixture(mount)
    try {
      select(passage)
      await expect.poll(open).toBe(true)
      await userEvent.keyboard('{Alt>}{F10}{/Alt}')
      expect(document.activeElement).toBe(controls[0])
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(controls[2])
      await userEvent.keyboard('{Home}')
      expect(document.activeElement).toBe(controls[0])
      await userEvent.keyboard('{Escape}')
      expect(open()).toBe(false)
    } finally {
      dispose()
    }
  })
  placementTests(mount)
  rowTests(mount)
}
