import { verifyDrag, finger } from './drag-contract'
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
  it('shares Button styles, aligns mixed icons and highlights destructive actions', async () => {
    const { el } = setup()
    await checkAppearance(el)
  })
  nativeTest(setup)
  pressTest(setup)
  touchTest(setup)
  scrollTest(setup)
  it('selects on primary drag release', async () => {
    const { el, choose } = setup()
    await verifyDrag(el, choose, 0)
  })
  loadingTest(setup)
  it('skips disabled choices, wraps and restores focus after Escape or selection', async () => {
    const { el, choose } = setup()
    const trigger = () => el.querySelector<HTMLButtonElement>('[aria-haspopup=menu]')!
    await expect.poll(() => trigger()?.getAttribute('aria-expanded')).toBe('false')
    trigger().focus()
    await userEvent.keyboard('{ArrowDown}')
    const last = el.querySelectorAll('[role^=menuitem]')[2]
    last.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', bubbles: true }))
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

async function checkAppearance(el: HTMLElement) {
  await expect
    .poll(() => el.querySelector('[aria-haspopup=menu]')?.getAttribute('aria-expanded'))
    .toBe('false')
  const trigger = el.querySelector<HTMLButtonElement>('[aria-haspopup=menu]')!
  expect(trigger.dataset.variant).toBe('outline')
  expect(getComputedStyle(trigger).height).toBe('30px')
  expect(getComputedStyle(trigger).borderRadius).toBe('999px')
  await userEvent.click(trigger)
  const panel = el.querySelector<HTMLElement>('[role=menu]')!
  expect(getComputedStyle(panel, '::backdrop').display).toBe('none')
  const list = panel.querySelector<HTMLElement>('[data-menu-list]')!
  const [first, second, last] = panel.querySelectorAll<HTMLElement>('[role^=menuitem]')
  const line = panel.querySelector('[role=separator]')!
  const icon = first.querySelector('[data-menu-icon]')!
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('width', '24')
  icon.append(svg)
  expect(svg.getBoundingClientRect().width).toBe(14)
  expect(line.getBoundingClientRect().left).toBeCloseTo(svg.getBoundingClientRect().left)
  expect(line.getBoundingClientRect().right).toBeCloseTo(first.getBoundingClientRect().right - 12)
  expect(getComputedStyle(first).borderRadius).toBe('999px')
  expect(parseFloat(getComputedStyle(panel).borderRadius)).toBe(first.offsetHeight / 2 + 5)
  expect(getComputedStyle(first).paddingLeft).toBe('36px')
  expect(getComputedStyle(second).paddingLeft).toBe('36px')
  icon.remove()
  expect(line.getBoundingClientRect().left - last.getBoundingClientRect().left).toBe(
    parseFloat(getComputedStyle(last).paddingLeft),
  )
  expect(getComputedStyle(list, '::before').backgroundColor).toMatch(/, 0\.\d+\)$/)
  await userEvent.hover(last)
  expect(document.activeElement).toBe(last)
  expect(getComputedStyle(last).color).toMatch(/^rgb\((255, 146, 154|163, 17, 48)\)$/)
  expect(getComputedStyle(list, '::before').backgroundColor).toMatch(/^rgba\((255|205), .*0\.[12]\)$/)
  await userEvent.keyboard('{ArrowDown}')
  expect(list.style.getPropertyValue('--kit-row-y')).toBe(first.offsetTop + 'px')
  expect(list.dataset.rowHighlight).toBe('default')
  expect(getComputedStyle(first).outlineStyle).toBe('none')
}

function loadingTest(setup: () => ReturnType<typeof fixture>) {
  it('overlays a spinner and prevents activation of loading buttons and links', async () => {
    const { el, choose } = setup()
    await expect.poll(() => el.querySelectorAll('[aria-busy=true]').length).toBe(2)
    const [button, link] = el.querySelectorAll<HTMLElement>('[aria-busy=true]')
    expect(button.matches(':disabled')).toBe(true)
    expect(button.textContent?.trim()).toBe('Delete')
    expect(getComputedStyle(button).backgroundColor).toBe('rgb(196, 39, 54)')
    expect(getComputedStyle(button).color).toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(button, '::after').position).toBe('absolute')
    expect(link.hasAttribute('href')).toBe(false)
    expect(link.ariaDisabled).toBe('true')
    button.click()
    link.click()
    expect(choose).not.toHaveBeenCalled()
  })
}

function nativeTest(setup: () => ReturnType<typeof fixture>) {
  it('uses native controls and gives matching button and link styles', async () => {
    const { el } = setup()
    await expect.poll(() => el.querySelectorAll('[data-slot=button]').length).toBe(7)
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
}

function touchTest(setup: () => ReturnType<typeof fixture>) {
  it('slides across enabled menu rows and commits only the release target', async () => {
    const { el, choose } = setup()
    await expect.poll(() => el.querySelector('[data-kit-menu-trigger]')).toBeTruthy()
    const trigger = el.querySelector<HTMLElement>('[data-kit-menu-trigger]')!
    trigger.click()
    const rows = el.querySelectorAll<HTMLElement>('[role^=menuitem]')
    const touch = finger(rows[0])
    touch('start', rows[0])
    touch('move', rows[1])
    expect(document.activeElement).not.toBe(rows[1])
    touch('move', rows[2])
    expect(document.activeElement).toBe(rows[2])
    expect(choose).not.toHaveBeenCalled()
    expect(touch('end', rows[2])).toBe(true)
    expect(choose).toHaveBeenCalledOnce()
  })
}

function scrollTest(setup: () => ReturnType<typeof fixture>) {
  it('scrolls long menus and reveals keyboard focus', async () => {
    const { el } = setup()
    await expect.poll(() => el.querySelector('[data-kit-menu-trigger]')).toBeTruthy()
    const panel = el.querySelector<HTMLElement>('[role=menu]')!
    panel.style.setProperty('--menu-height', '82px')
    el.querySelector<HTMLElement>('[data-kit-menu-trigger]')!.click()
    const rows = panel.querySelectorAll<HTMLElement>('[role^=menuitem]')
    const list = panel.querySelector<HTMLElement>('[data-menu-list]')!
    expect(list.clientHeight).toBeLessThan(list.scrollHeight)
    await expect.poll(() => list.hasAttribute('data-after')).toBe(true)
    const touch = finger(rows[0])
    touch('start', rows[0])
    await new Promise((resolve) => setTimeout(resolve, 260))
    touch('move', panel, panel.clientHeight - 2)
    await expect.poll(() => list.scrollTop).toBeGreaterThan(5)
    expect(panel.scrollTop).toBe(0)
    expect(list.hasAttribute('data-before')).toBe(true)
    touch('cancel', panel)
    await userEvent.keyboard('{Home}{End}')
    expect(document.activeElement).toBe(rows[2])
    expect(rows[2].getBoundingClientRect().bottom).toBeLessThanOrEqual(
      panel.getBoundingClientRect().bottom + 1,
    )
  })
}

function pressTest(setup: () => ReturnType<typeof fixture>) {
  it('shows feedback only while a touch press is held', async () => {
    const { el } = setup()
    await expect.poll(() => el.querySelector('[data-slot=button]')).toBeTruthy()
    const [button, , disabled] = el.querySelectorAll<HTMLElement>('[data-slot=button]')
    const event = (type: string) =>
      new PointerEvent(type, { bubbles: true, pointerType: 'touch', isPrimary: true })
    const color = () => getComputedStyle(button).backgroundColor
    const initial = color()
    for (const finish of ['pointerup', 'pointercancel']) {
      button.dispatchEvent(event('pointerdown'))
      expect(button.hasAttribute('data-pressed')).toBe(true)
      expect(color()).not.toBe(initial)
      window.dispatchEvent(event(finish))
      expect(color()).toBe(initial)
    }
    disabled.dispatchEvent(event('pointerdown'))
    expect(disabled.hasAttribute('data-pressed')).toBe(false)
  })
}
