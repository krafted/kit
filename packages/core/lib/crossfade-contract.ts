import { expect, it } from 'vitest'

type Mount = (host: HTMLElement) => { set: (text: string) => void; dispose: () => void }
export function crossfadeTests(mount: Mount) {
  it('blends successive labels and hides only the outgoing copy from assistive technology', async () => {
    const host = document.body.appendChild(document.createElement('main'))
    const { set, dispose } = mount(host)
    const current = () => host.querySelector('[data-crossfade-current]')
    const previous = () => host.querySelector('[data-crossfade-previous]')
    try {
      await expect.poll(() => current()?.textContent).toBe('Ready')
      expect(previous()).toBeNull()
      set('Saving')
      await expect.poll(() => previous()?.textContent).toBe('Ready')
      expect(previous()!.getAttribute('aria-hidden')).toBe('true')
      expect(current()!.getAnimations()[0].effect!.getTiming().duration).toBe(600)
      set('Saved')
      await expect.poll(() => previous()?.textContent).toBe('Saving')
      expect(host.querySelectorAll('[data-crossfade-previous]')).toHaveLength(1)
      expect(current()!.textContent).toBe('Saved')
      host.getAnimations({ subtree: true }).forEach((a) => a.finish())
      await expect.poll(previous).toBeNull()
    } finally {
      dispose()
      host.remove()
    }
  })
}
