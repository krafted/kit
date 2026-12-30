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
    for (const variant of ['default', 'compact'] as const) {
      root.render(<Demo variant={variant}>Composer</Demo>)
      await expect.poll(() => host.querySelector('.ak-composer')?.getAttribute('data-variant')).toBe(variant)
      const rows = host.querySelectorAll('.queue li')
      expect(rows).toHaveLength(2)
      const plus = center(host.querySelector('.attachment')!)
      const stop = center(host.querySelector('.ak-action')!)
      for (const row of rows) {
        expect(center(row.querySelector(':scope > svg')!)).toBeCloseTo(plus)
        expect(center(row.querySelector('button:last-child svg')!)).toBeCloseTo(stop)
      }
    }
  } finally {
    root.unmount()
    host.remove()
  }
})
