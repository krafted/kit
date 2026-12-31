import { Shimmer } from './shimmer'
import { shimmerTests } from '../../../core/lib/shimmer-contract'
import { Truncate } from '../truncate/truncate'
import { createRoot } from 'react-dom/client'
import { Crossfade } from '../crossfade/crossfade'
import { expect, it } from 'vitest'
shimmerTests((host, text, truncate) => {
  const root = createRoot(host)
  root.render(<Shimmer>{truncate ? <Truncate>{text}</Truncate> : text}</Shimmer>)
  return () => root.unmount()
})

it('keeps the same sweep as fixed-width crossfading labels change', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  host.style.display = 'grid'
  host.style.placeItems = 'center'
  const root = createRoot(host)
  function render(text: string) {
    root.render(
      <Shimmer>
        <Crossfade style={{ width: 98 }}>{text}</Crossfade>
      </Shimmer>,
    )
  }
  try {
    render('Thinking…')
    const band = () => host.querySelector<HTMLElement>('[data-shimmer-band]')
    await expect.poll(() => band()?.getAnimations().length).toBe(1)
    const animation = band()!.getAnimations()[0]
    render('Exploring…')
    await expect.poll(() => host.querySelector('[data-crossfade-current]')?.textContent).toBe('Exploring…')
    await expect.poll(() => host.querySelector('[data-crossfade-previous]')).toBeNull()
    expect(band()!.parentElement!.offsetWidth).toBe(98)
    expect(band()!.getAnimations()).toEqual([animation])
  } finally {
    root.unmount()
    host.remove()
  }
})
