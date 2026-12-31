import { expect, it } from 'vitest'
import { refraction } from './refraction'
it('renders the track through a pressed lens and releases the drawing surface', async () => {
  const root = document.body.appendChild(document.createElement('span'))
  const style = document.createElement('style')
  style.textContent = '.test-track::before{content:"";background:rgb(30,200,55)}'
  root.className = 'test-track'
  root.style.cssText = 'display:block;width:64px;height:28px;position:relative'
  const knob = root.appendChild(document.createElement('span'))
  knob.style.cssText = 'position:absolute;top:-6px;left:0;width:64px;height:40px;border-radius:20px'
  root.append(style)
  const release = refraction(knob)
  try {
    root.dataset.pressed = ''
    await expect.poll(() => knob.querySelector('canvas')).toBeTruthy()
    const canvas = knob.querySelector('canvas')!
    const [red, green, , alpha] = canvas
      .getContext('2d')!
      .getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data
    expect(green).toBeGreaterThan(red)
    expect(alpha).toBeGreaterThan(240)
    // The rim catches the track again beyond the clear part of the lens.
    const ctx = canvas.getContext('2d')!
    const rim = ctx.getImageData(canvas.width / 2, 0, 1, 1).data
    const gap = ctx.getImageData(canvas.width / 2, canvas.height / 8, 1, 1).data
    expect(rim[1]).toBeGreaterThan(rim[0])
    expect(rim[3]).toBeGreaterThan(gap[3] + 80)
    delete root.dataset.pressed
    await expect.poll(() => knob.querySelector('canvas')).toBeNull()
  } finally {
    release()
    root.remove()
  }
})
