import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { Demo } from './Demo'
import '../site.css'
import './demo.css'

function center(element: Element) {
  const { left, width } = element.getBoundingClientRect()
  return left + width / 2
}

it.each([320, 720])('aligns both queue edges with the toolbar at %ipx', async (width) => {
  const host = document.body.appendChild(document.createElement('div'))
  host.style.width = width + 'px'
  const root = createRoot(host)
  try {
    for (const size of ['default', 'compact'] as const) {
      root.render(<Demo size={size}>Composer</Demo>)
      await expect.poll(() => host.querySelector('.ak-composer')?.getAttribute('data-size')).toBe(size)
      const rows = host.querySelectorAll('.queue [data-queue-item]')
      expect(rows).toHaveLength(2)
      const line = getComputedStyle(rows[1], '::before')
      expect(line.height).toBe('1px')
      expect(line.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
      const text = rows[1].querySelector('span')!.getBoundingClientRect()
      expect(parseFloat(line.left)).toBeCloseTo(text.left - rows[1].getBoundingClientRect().left)
      expect(line.right).toBe('0px')
      const edge = host.querySelector('.ak-composer')!.getBoundingClientRect().right
      expect(rows[1].getBoundingClientRect().right).toBeCloseTo(edge)
      const plus = center(host.querySelector('.attachment')!)
      const model = host.querySelector('.model')!.getBoundingClientRect()
      const attachment = host.querySelector('.attachment')!.getBoundingClientRect()
      expect(model.left - attachment.right).toBe(1)
      const stop = center(host.querySelector('.ak-action')!)
      for (const row of rows) {
        expect(center(row.querySelector('[data-queue-handle]')!)).toBeCloseTo(plus)
        expect(center(row.querySelector('button[aria-label^="Delete message"] svg')!)).toBeCloseTo(stop)
      }
    }
  } finally {
    root.unmount()
    host.remove()
  }
})
