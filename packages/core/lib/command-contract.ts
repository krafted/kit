import { finger } from './drag-contract'
import { it, expect, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import axe from 'axe-core'
import type { CommandOptions, CommandItem } from '../components/command/command'
type Mount = (root: HTMLElement, options: CommandOptions) => () => void
const items: CommandItem[] = [
  { id: 'toggle', label: 'Toggle sidebar', group: 'Suggested', shortcut: ['⌘', 'B'] },
  { id: 'disabled', label: 'Unavailable', disabled: true },
  {
    id: 'search',
    label: 'Search projects',
    group: 'Search',
    badge: 2,
    children: [
      { id: 'kit', label: 'Kit', detail: 'Local', badge: 'Current' },
      { id: 'design', label: 'Design system' },
    ],
  },
]
async function fixture(mount: Mount, options: Partial<CommandOptions> = {}) {
  const root = document.body.appendChild(document.createElement('main'))
  const onSelect = vi.fn()
  const release = mount(root, { items, onSelect, ...options })
  const field = () => root.querySelector<HTMLInputElement>('input')!
  await expect.poll(() => field()?.getAttribute('aria-controls')).toBeTruthy()
  const input = field()
  input.focus()
  const active = () => root.querySelector('[aria-selected=true] [data-command-label]')?.textContent
  const fill = (value: string) => {
    input.value = value
    input.dispatchEvent(new InputEvent('input', { bubbles: true }))
  }
  return {
    root,
    input,
    active,
    fill,
    onSelect,
    dispose() {
      release()
      root.remove()
    },
  }
}
function pointerTest(mount: Mount) {
  it('moves the highlight with the pointer while keeping input focus', async () => {
    const { root, input, dispose } = await fixture(mount)
    try {
      const surface = input.closest<HTMLElement>('[data-command]')!
      expect(getComputedStyle(surface).borderTopWidth).toBe('0px')
      const shadow = getComputedStyle(surface).boxShadow
      input.blur()
      expect(getComputedStyle(surface).boxShadow).toBe(shadow)
      input.focus()
      const list = root.querySelector<HTMLElement>('[data-command-list]')!
      const rows = list.querySelectorAll<HTMLElement>('[data-command-index]')
      const y = () => list.style.getPropertyValue('--kit-row-y')
      await userEvent.hover(rows[1])
      expect(y()).toBe(rows[0].offsetTop + 'px')
      await userEvent.hover(rows[2])
      expect(y()).toBe(rows[2].offsetTop + 'px')
      expect(document.activeElement).toBe(input)
    } finally {
      dispose()
    }
  })
}
export function commandTests(mount: Mount) {
  pointerTest(mount)
  tapTest(mount)
  touchTests(mount)
  it('wraps around disabled choices and restores the parent selection', async () => {
    const { root, active, input, onSelect, dispose } = await fixture(mount)
    try {
      expect(active()).toBe('Toggle sidebar')
      expect(root.querySelector('[data-command].kit-glass')).toBeTruthy()
      expect(
        getComputedStyle(root.querySelector('[data-command-list]')!, '::before').backgroundColor,
      ).toMatch(/, 0\.\d+\)$/)
      expect(root.querySelectorAll('[data-command-heading]')).toHaveLength(2)
      expect(root.querySelectorAll('[data-kbd] kbd')).toHaveLength(2)
      await userEvent.keyboard('{ArrowUp}')
      expect(active()).toBe('Search projects')
      await userEvent.keyboard('{ArrowDown}')
      expect(active()).toBe('Toggle sidebar')
      await userEvent.keyboard('{ArrowDown}{ArrowRight}')
      await expect.poll(active).toBe('Kit')
      expect(document.activeElement).toBe(input)
      const back = root.querySelector('[data-command-back]')!
      expect(getComputedStyle(back, '::before').maskImage).toContain('image/svg+xml')
      await userEvent.keyboard('{Enter}')
      expect(onSelect).toHaveBeenCalledWith(items[2].children![0])
      await userEvent.keyboard('{Escape}')
      await expect.poll(active).toBe('Search projects')
      expect((await axe.run(root)).violations.map((v) => v.id)).toEqual([])
    } finally {
      dispose()
    }
  })
  resetTest(mount)
  it('flattens groups and highlights noncontiguous matches', async () => {
    const { root, fill, active, onSelect, dispose } = await fixture(mount)
    try {
      fill('dsys')
      await expect.poll(active).toBe('Design system')
      expect(root.querySelector('[data-command-heading]')).toBeNull()
      expect(root.querySelectorAll('mark').length).toBeGreaterThan(1)
      root.querySelector<HTMLElement>('[role=option]')!.click()
      expect(onSelect).toHaveBeenCalledWith(items[2].children![1])
      fill('zzzz')
      await expect.poll(() => root.textContent).toContain('No results')
    } finally {
      dispose()
    }
  })
  asyncTests(mount)
}
function asyncTests(mount: Mount) {
  it('cancels stale searches and keeps the latest results', async () => {
    const slow = Promise.withResolvers<CommandItem[]>()
    const fast = Promise.withResolvers<CommandItem[]>()
    const search = vi.fn((term: string, _signal: AbortSignal) =>
      term === 'one' ? slow.promise : fast.promise,
    )
    const { root, active, fill, dispose } = await fixture(mount, { items: [], search })
    try {
      fill('one')
      await expect.poll(() => root.querySelector('[data-command-spinner]')).toBeTruthy()
      fill('two')
      expect(search.mock.calls[0][1].aborted).toBe(true)
      fast.resolve([{ id: 'two', label: 'Two' }])
      await expect.poll(active).toBe('Two')
      slow.resolve([{ id: 'one', label: 'One' }])
      await slow.promise
      expect(active()).toBe('Two')
      expect(root.querySelector('[data-command-spinner]')).toBeNull()
    } finally {
      dispose()
    }
  })
  it('masks only overflowing edges and scrolls to the active option', async () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ id: String(i), label: 'Item ' + i }))
    const { root, dispose } = await fixture(mount, { items: many })
    try {
      const list = root.querySelector<HTMLElement>('[data-command-list]')!
      await expect.poll(() => list.hasAttribute('data-after')).toBe(true)
      expect(list.hasAttribute('data-before')).toBe(false)
      const surface = list.parentElement!.getBoundingClientRect()
      const edge = list.getBoundingClientRect()
      expect(surface.bottom - edge.bottom).toBeCloseTo(1)
      expect(edge.left - surface.left).toBeCloseTo(1)
      expect(list.querySelector('[role=option]')!.getBoundingClientRect().left - edge.left).toBe(5)
      await userEvent.keyboard('{End}')
      await expect.poll(() => list.hasAttribute('data-before')).toBe(true)
      await expect.poll(() => list.hasAttribute('data-after')).toBe(false)
    } finally {
      dispose()
    }
  })
}

function resetTest(mount: Mount) {
  it('resets the active row even when the filtered labels stay unchanged', async () => {
    const { fill, active, dispose } = await fixture(mount)
    try {
      await userEvent.keyboard('{ArrowDown}')
      expect(active()).toBe('Search projects')
      fill(' ')
      await expect.poll(active).toBe('Toggle sidebar')
    } finally {
      dispose()
    }
  })
}

function tapTest(mount: Mount) {
  it('highlights a tap before release on a scrollable list without scrolling or running it early', async () => {
    const items = Array.from({ length: 20 }, (_, i) => ({ id: String(i), label: 'Row ' + i }))
    const { root, active, dispose, onSelect } = await fixture(mount, { items })
    try {
      const list = root.querySelector<HTMLElement>('[data-command-list]')!
      list.style.maxHeight = '160px'
      const row = list.querySelectorAll<HTMLElement>('[data-command-index]')[2]
      row.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }))
      expect(active()).toBe('Row 2')
      expect(onSelect).not.toHaveBeenCalled()
      row.click()
      expect(onSelect).toHaveBeenCalledOnce()
      expect(active()).toBe('Row 2')
      expect(list.scrollTop).toBe(0)
    } finally {
      dispose()
    }
  })
}
function touchTests(mount: Mount) {
  it('tracks a finger without selecting on cancellation or release outside', async () => {
    const { root, active, input, onSelect, dispose } = await fixture(mount)
    try {
      const rows = root.querySelectorAll<HTMLElement>('[data-command-index]')
      const touch = finger(rows[0])
      touch('start', rows[0])
      touch('move', rows[2])
      expect(active()).toBe('Search projects')
      touch('end', input)
      expect(onSelect).not.toHaveBeenCalled()
      touch('start', rows[0])
      touch('cancel', rows[0])
      expect(onSelect).not.toHaveBeenCalled()
      touch('start', rows[2])
      touch('move', rows[0])
      touch('end', rows[0])
      expect(onSelect).toHaveBeenCalledOnce()
    } finally {
      dispose()
    }
  })
  it('keeps native swipes and scrolls under a held finger', async () => {
    const items = Array.from({ length: 30 }, (_, i) => ({ id: String(i), label: 'Row ' + i }))
    const { root, dispose, onSelect } = await fixture(mount, { items })
    try {
      const list = root.querySelector<HTMLElement>('[data-command-list]')!
      list.style.maxHeight = '160px'
      const first = list.querySelector<HTMLElement>('[data-command-index]')!
      const touch = finger(first)
      touch('start', first)
      expect(touch('move', list, 150)).toBe(false)
      touch('end', list)
      expect(onSelect).not.toHaveBeenCalled()
      touch('start', first)
      await new Promise((resolve) => setTimeout(resolve, 260))
      expect(touch('move', list, 158)).toBe(true)
      await expect.poll(() => list.scrollTop).toBeGreaterThan(45)
      touch('cancel', list)
      expect(onSelect).not.toHaveBeenCalled()
    } finally {
      dispose()
    }
  })
}
