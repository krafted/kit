import { tabsTests } from '../../../core/lib/tabs-contract'
import { Tabs } from './tabs'
import { createRoot } from 'react-dom/client'
tabsTests((host, onValueChange, onClick) => {
  const root = createRoot(host)
  root.render(
    <Tabs.Root variant="underline" onValueChange={onValueChange}>
      <Tabs.List aria-label="Workspace">
        <Tabs.Trigger value="files">Files</Tabs.Trigger>
        <Tabs.Trigger value="archive" disabled>
          Archive
        </Tabs.Trigger>
        <Tabs.Item>
          <Tabs.Trigger value="notes">Notes and an extremely long title</Tabs.Trigger>
          <Tabs.Badge>17</Tabs.Badge>
          <Tabs.Close onClick={onClick} />
          <Tabs.Preview>Preview</Tabs.Preview>
        </Tabs.Item>
      </Tabs.List>
      <Tabs.Content value="files">Files</Tabs.Content>
      <Tabs.Content value="notes">Notes</Tabs.Content>
    </Tabs.Root>,
  )
  return () => root.unmount()
})

import { expect, it, vi } from 'vitest'
import { finger } from '../../../core/lib/drag-contract'

it('reports a touch reorder without mutating the controlled order', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const change = vi.fn()
  try {
    root.render(
      <Tabs.Root reorderable order={['second', 'first']} onOrderChange={change}>
        <Tabs.List aria-label="Workspace">
          <Tabs.Trigger value="first">First</Tabs.Trigger>
          <Tabs.Trigger value="second">Second</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>,
    )
    await expect.poll(() => host.querySelector('[role=tablist]')?.getAttribute('aria-owns')).toBeTruthy()
    const [first, second] = host.querySelectorAll<HTMLElement>('[role=tab]')
    const touch = finger(second)
    touch('start', second)
    await expect.poll(() => host.querySelector('[data-dragged]')).toBeTruthy()
    touch('move', first)
    touch('end', first)
    expect(change).toHaveBeenCalledExactlyOnceWith(['first', 'second'])
    expect(second.offsetLeft).toBeLessThan(first.offsetLeft)
  } finally {
    root.unmount()
    host.remove()
  }
})
