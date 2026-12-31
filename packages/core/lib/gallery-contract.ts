import { expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import type { Move } from './gallery-fixture'

export function galleryTests(mount: (host: HTMLElement, move: Move) => () => void) {
  it('composes accessible controls, queued attachments and a focus-restoring lightbox', async () => {
    const host = document.body.appendChild(document.createElement('div'))
    const move = vi.fn()
    const dispose = mount(host, move)
    try {
      await expect.poll(() => host.querySelector('[data-queue-handle]')).toBeTruthy()
      expect(host.querySelector('.kit-glass mark')!.textContent).toBe('Sky')
      expect(host.querySelector('[data-kbd]')!.ariaLabel).toBe('Command + K')
      expect(host.querySelectorAll('kbd')).toHaveLength(2)
      expect(host.querySelector('kbd i')!.ariaLabel).toBe('command')
      expect(host.querySelector('[data-badge]')!.textContent).toBe('2')
      const disabled = host.querySelector<HTMLInputElement>('input[aria-label="Locked"]')!
      disabled.click()
      expect(disabled.disabled).toBe(true)
      expect(disabled.checked).toBe(false)
      const thumb = host.querySelector<HTMLImageElement>('[data-queue-thumbnail]')!
      expect(thumb.alt).toBe('Sky')
      expect(thumb.draggable).toBe(false)
      const handles = host.querySelectorAll<HTMLButtonElement>('[data-queue-handle]')
      handles[0].focus()
      await userEvent.keyboard('{ArrowUp}{ArrowDown}')
      expect(move.mock.calls).toEqual([[0, 1]])
      await expect.poll(() => document.activeElement).toBe(handles[1])
      await checkGallery(host)
    } finally {
      dispose()
      host.remove()
    }
  })
}
async function checkGallery(host: HTMLElement) {
  const button = host.querySelector<HTMLButtonElement>('[data-lightbox-trigger]')!
  expect(button.ariaLabel).toBe('Sky')
  button.click()
  await expect.poll(() => document.querySelector('dialog.kit-lightbox[open]')).toBeTruthy()
  await userEvent.keyboard('{ArrowRight}')
  await expect.poll(() => document.querySelector('dialog img[alt="Sea"]')).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.activeElement).toBe(button)
}
