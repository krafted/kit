import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { frameworks } from '../lib/frameworks'
import { ReadableCode } from './ReadableCode'
import '../site.css'

it('mounts pre-highlighted previews immediately, including a customized glow', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  host.className = 'snippet'
  host.style.width = '260px'
  const root = createRoot(host)
  const contents = frameworks[0].example.replace('#629fff', '#abcdef')
  try {
    root.render(<ReadableCode name="Chat.tsx" contents={contents} numbered />)
    const code = () => host.querySelector('diffs-container')?.shadowRoot?.querySelector('code')
    await expect.poll(() => code()?.textContent).toContain('#abcdef')
    expect(code()?.querySelector('span[style]')).toBeTruthy()
    expect(host.querySelector('pre')).toBeNull()
    const scroll = code()!
    const gutter = scroll.querySelector<HTMLElement>('[data-gutter]')!
    const left = gutter.getBoundingClientRect().left
    scroll.scrollLeft = 100
    expect(scroll.scrollLeft).toBeGreaterThan(0)
    expect(gutter.getBoundingClientRect().left).toBe(left)
    expect(getComputedStyle(gutter).backgroundColor).toBe('rgb(23, 23, 23)')
  } finally {
    root.unmount()
    host.remove()
  }
})
