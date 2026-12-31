import { expect, it } from 'vitest'
import { createRoot } from 'react-dom/client'
import { Code } from './Code'
import { frameworks } from '../../lib/frameworks'
import '../../site.css'
import './code.css'

it('toggles Pierre wrapping across snippets and saves the choice', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  host.className = 'docs'
  host.style.width = '290px'
  const root = createRoot(host)
  const sample = <Code value={frameworks[0].example} filename="ComposerExample.tsx" numbered />
  const modes = () =>
    Array.from(
      host.querySelectorAll('diffs-container'),
      (el) => el.shadowRoot?.querySelector('pre')?.dataset.overflow,
    )
  try {
    root.render(
      <>
        {sample}
        {sample}
      </>,
    )
    await expect.poll(modes).toEqual(['scroll', 'scroll'])
    const toggle = host.querySelector<HTMLButtonElement>('[aria-label="Wrap lines"]')!
    toggle.click()
    await expect.poll(modes).toEqual(['wrap', 'wrap'])
    expect(toggle.ariaPressed).toBe('true')
    expect(localStorage.getItem('kit.codeOverflow')).toBe('wrap')
    const code = host.querySelector('diffs-container')!.shadowRoot!.querySelector('code')!
    expect(code.scrollWidth).toBe(code.clientWidth)
    expect(code.style.maskImage).toBe('')
    toggle.click()
    await expect.poll(modes).toEqual(['scroll', 'scroll'])
    expect(toggle.ariaPressed).toBe('false')
  } finally {
    root.unmount()
    host.remove()
    localStorage.removeItem('kit.codeOverflow')
  }
})
