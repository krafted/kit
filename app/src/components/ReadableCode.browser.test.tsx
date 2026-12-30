import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { ReadableCode } from './ReadableCode'
import '../site.css'

it('restores the source if the highlighted block collapses', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  host.className = 'snippet'
  host.style.width = '300px'
  const root = createRoot(host)
  const contents = 'export const message = "Hello"'
  try {
    root.render(<ReadableCode name="example.ts" contents={contents} />)
    await expect
      .poll(() => host.querySelector('.syntax')?.getAttribute('aria-hidden'), { timeout: 7000 })
      .toBe('false')
    const highlighted = host.querySelector<HTMLElement>('diffs-container')!
    expect(highlighted.offsetHeight).toBeGreaterThan(20)
    highlighted.style.display = 'none'
    await expect.poll(() => host.querySelector('pre')?.innerText).toBe(contents)
    highlighted.style.display = 'block'
    await expect.poll(() => host.querySelector('pre')).toBeNull()
  } finally {
    root.unmount()
    host.remove()
  }
}, 10000)
