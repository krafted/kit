import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { GlassPreview } from './GlassGuide'
it('keeps the glass inside the preview and resets to center', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  host.style.width = '280px'
  const root = createRoot(host)
  try {
    root.render(<GlassPreview />)
    await expect.poll(() => host.querySelector('button')).toBeTruthy()
    const button = host.querySelector('button')!
    const center = button.getBoundingClientRect()
    button.focus()
    await userEvent.keyboard('{ArrowLeft}{ArrowDown}')
    expect(button.getBoundingClientRect().x).toBeCloseTo(center.x - 12)
    expect(button.getBoundingClientRect().y).toBeCloseTo(center.y + 12)
    await userEvent.keyboard('{ArrowRight>18/}')
    expect(button.getBoundingClientRect().right).toBeLessThan(host.getBoundingClientRect().right)
    await userEvent.keyboard('{Enter}')
    expect(button.getBoundingClientRect().x).toBeCloseTo(center.x)
    expect(button.getBoundingClientRect().y).toBeCloseTo(center.y)
  } finally {
    root.unmount()
    host.remove()
  }
})
