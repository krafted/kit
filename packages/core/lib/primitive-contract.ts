import { it, expect, afterEach, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import axe from 'axe-core'
type Mount = (el: HTMLElement, choose: () => void) => () => void
function fixture(mount: Mount) {
  const el = document.createElement('main')
  const choose = vi.fn()
  document.body.append(el)
  const dispose = mount(el, choose)
  return {
    el,
    choose,
    remove() {
      dispose()
      el.remove()
    },
  }
}
export function primitiveTests(mount: Mount) {
  let cleanup: () => void
  afterEach(() => cleanup())
  function setup() {
    const view = fixture(mount)
    cleanup = view.remove
    return view
  }
  it('uses native controls and gives matching button and link styles', async () => {
    const { el } = setup()
    await expect.poll(() => el.querySelectorAll('[data-slot=button]').length).toBe(4)
    const [button, link, disabled, disabledLink] = el.querySelectorAll<HTMLElement>('[data-slot=button]')
    expect(button.getAttribute('type')).toBe('button')
    expect(link.getAttribute('href')).toBe('#hello')
    expect(link.className).toBe(button.className)
    expect(getComputedStyle(button).width).toBe('36px')
    expect(getComputedStyle(link).borderStyle).toBe('solid')
    expect(disabled.matches(':disabled')).toBe(true)
    expect(disabledLink.hasAttribute('href')).toBe(false)
    expect(disabledLink.getAttribute('aria-disabled')).toBe('true')
    button.focus()
    expect(getComputedStyle(button).backgroundColor).toBe('rgb(229, 229, 229)')
    expect((await axe.run(el)).violations.map((v) => v.id)).toEqual([])
  })
  it('skips disabled choices, wraps and restores focus after Escape or selection', async () => {
    const { el, choose } = setup()
    const trigger = () => el.querySelector<HTMLButtonElement>('[aria-haspopup=menu]')!
    await expect.poll(() => trigger()?.getAttribute('aria-expanded')).toBe('false')
    trigger().focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement!.textContent!.trim()).toBe('One')
    await userEvent.keyboard('{ArrowUp}')
    expect(document.activeElement!.textContent!.trim()).toBe('Three')
    await userEvent.keyboard('{Escape}')
    expect(document.activeElement).toBe(trigger())
    await userEvent.click(trigger())
    await expect.poll(() => trigger().getAttribute('aria-expanded')).toBe('true')
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(choose).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(trigger())
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
  })
}
