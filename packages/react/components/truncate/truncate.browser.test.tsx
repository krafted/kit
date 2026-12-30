import { it, expect } from 'vitest'
import { userEvent } from 'vitest/browser'
import { truncateTests } from '../../../core/lib/truncate-contract'
import { Truncate } from './truncate'
import { createRoot } from 'react-dom/client'
truncateTests((host, text, options) => {
  const root = createRoot(host)
  root.render(<Truncate {...options}>{text}</Truncate>)
  return () => root.unmount()
})

it('uses the parent button for keyboard focus and removes the hint when the label shrinks', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const render = (text: string) =>
    root.render(
      <button style={{ width: 100 }}>
        <Truncate variant="ellipsis">{text}</Truncate>
      </button>,
    )
  const trigger = () => host.querySelector('button')!
  try {
    render('src/components/truncate/truncate.tsx')
    await expect.poll(() => trigger()?.hasAttribute('data-kit-tip-trigger')).toBe(true)
    expect(trigger().querySelector('span')!.tabIndex).toBe(-1)
    await userEvent.tab()
    expect(document.activeElement).toBe(trigger())
    expect(document.querySelector('[data-kit-tip]:popover-open')?.textContent).toBe(
      'src/components/truncate/truncate.tsx',
    )
    render('src')
    await expect.poll(() => trigger().hasAttribute('data-kit-tip-trigger')).toBe(false)
    expect(document.querySelector('[data-kit-tip]:popover-open')).toBeNull()
  } finally {
    root.unmount()
    host.remove()
  }
})
