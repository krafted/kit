import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { connectLightbox } from './lightbox'
function gallery() {
  const root = document.body.appendChild(document.createElement('div'))
  const src =
    'data:image/svg+xml,' +
    encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="900"/>')
  for (const name of ['Lake', 'Road', 'Flower']) {
    const button = document.createElement('button')
    button.dataset.lightboxTrigger =
      name === 'Flower' ? new URL('../../../../app/public/gallery/flower.mp4', import.meta.url).href : src
    button.ariaLabel = name
    button.textContent = name
    root.append(button)
  }
  root.lastElementChild!.setAttribute('data-kind', 'video')
  const dispose = connectLightbox(root)
  const first = root.querySelector('button')!
  first.focus()
  first.click()
  const dialog = document.querySelector<HTMLDialogElement>('dialog.kit-lightbox')!
  return {
    dialog,
    first,
    cleanup() {
      dispose()
      root.remove()
    },
  }
}
it('wraps through mixed media, selects a thumbnail and restores focus', async () => {
  const { dialog, first, cleanup } = gallery()
  try {
    expect(dialog.open).toBe(true)
    expect(dialog.querySelectorAll('.lb-strip button')).toHaveLength(3)
    await userEvent.keyboard('{ArrowLeft}')
    await expect.poll(() => dialog.querySelector('video')?.readyState).toBeGreaterThan(0)
    expect(dialog.querySelector('.lb-stage video')?.hasAttribute('controls')).toBe(true)
    dialog.querySelectorAll<HTMLButtonElement>('.lb-strip button')[1].click()
    expect(dialog.querySelector('img')?.alt).toBe('Road')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => dialog.isConnected).toBe(false)
    expect(document.activeElement).toBe(first)
  } finally {
    cleanup()
  }
})
it('zooms and pans from wheel gestures, then resets on navigation', async () => {
  const { dialog, cleanup } = gallery()
  try {
    const stage = dialog.querySelector<HTMLElement>('.lb-stage')!
    const img = stage.querySelector('img')!
    await img.decode()
    const center = { clientX: innerWidth / 2, clientY: innerHeight / 2 }
    stage.dispatchEvent(new WheelEvent('wheel', { ...center, ctrlKey: true, deltaY: -65 }))
    expect(stage.hasAttribute('data-zoomed')).toBe(true)
    const before = img.style.transform
    stage.dispatchEvent(new WheelEvent('wheel', { ...center, deltaX: 50 }))
    expect(img.style.transform).not.toBe(before)
    await userEvent.keyboard('{ArrowRight}')
    expect(stage.hasAttribute('data-zoomed')).toBe(false)
  } finally {
    cleanup()
  }
})

function swipe(stage: HTMLElement, dx: number, dy: number) {
  const init = { pointerId: 1, pointerType: 'touch', bubbles: true, clientX: 300, clientY: 200 }
  const end = { ...init, clientX: 300 + dx, clientY: 200 + dy }
  stage.dispatchEvent(new PointerEvent('pointerdown', init))
  stage.dispatchEvent(new PointerEvent('pointermove', end))
  stage.dispatchEvent(new PointerEvent('pointerup', end))
}
it('swipes a gallery in both directions and dismisses only past the pull threshold', async () => {
  const { dialog, cleanup } = gallery()
  try {
    const stage = dialog.querySelector<HTMLElement>('.lb-stage')!
    stage.setPointerCapture = () => {}
    const title = () => stage.querySelector('img')?.alt
    swipe(stage, -160, 0)
    await expect.poll(title).toBe('Road')
    swipe(stage, 160, 0)
    await expect.poll(title).toBe('Lake')
    swipe(stage, 0, 20)
    await expect.poll(() => stage.style.transform).toBe('')
    expect(dialog.open).toBe(true)
    swipe(stage, 0, 160)
    await expect.poll(() => dialog.isConnected).toBe(false)
  } finally {
    cleanup()
  }
})
