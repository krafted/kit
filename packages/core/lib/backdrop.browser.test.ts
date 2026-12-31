import { expect, it } from 'vitest'
import { connectGlass, glassClass, glassPopovers } from '../components/glass/glass'

function fixture() {
  const scope = document.body.appendChild(document.createElement('div'))
  scope.dataset.glassScene = ''
  scope.style.cssText = 'position:fixed;top:0;left:0;width:240px;height:140px;background:white'
  const rows = scope.appendChild(document.createElement('div'))
  rows.style.cssText = 'height:140px;overflow:auto'
  rows.innerHTML =
    '<div style="height:140px;background:red"></div><div style="height:140px;background:blue"></div>'
  const glass = scope.appendChild(document.createElement('div'))
  glass.className = glassClass
  glass.style.cssText =
    'position:absolute;top:20px;left:20px;width:200px;height:100px;--glass-tint:transparent;--glass-blur:8px'
  const release = connectGlass(glass)
  return { glass, rows, release, scope }
}
function pixel(node: HTMLElement) {
  const canvas = node.querySelector('canvas')
  if (!canvas) return []
  return Array.from(canvas.getContext('2d')!.getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data)
}
it('samples the DOM under a panel and refreshes on nested scroll and color changes', async () => {
  const { glass, rows, release, scope } = fixture()
  try {
    await expect.poll(() => pixel(glass)[0]).toBeGreaterThan(230)
    expect(getComputedStyle(glass).backdropFilter).toBe('none')
    rows.scrollTop = 140
    await expect.poll(() => pixel(glass)[2]).toBeGreaterThan(230)
    const row = rows.lastElementChild as HTMLElement
    row.style.background = 'lime'
    await expect.poll(() => pixel(glass)[1]).toBeGreaterThan(230)
    expect(glass.querySelector('canvas')?.ariaHidden).toBe('true')
    release()
    expect(glass.querySelector('canvas')).toBeNull()
  } finally {
    release()
    scope.remove()
  }
})
it('restores the browser backdrop over unsupported media', async () => {
  const { glass, rows, release, scope } = fixture()
  try {
    await expect.poll(() => pixel(glass)[0]).toBeGreaterThan(230)
    rows.replaceChildren(document.createElement('video'))
    await expect.poll(() => glass.querySelector('canvas')).toBeNull()
    expect(getComputedStyle(glass).backdropFilter).toContain('blur')
  } finally {
    release()
    scope.remove()
  }
})

it('renders the menu lens below the highlight on its first frame and on reopen', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const panel = host.appendChild(document.createElement('div'))
  panel.className = glassClass + ' kit-glass-panel'
  panel.style.cssText = 'width:184px;height:140px;border:0;padding:0;border-radius:26px'
  panel.popover = 'manual'
  const events = new AbortController()
  glassPopovers(host, events.signal)
  try {
    for (let i = 0; i < 2; i++) {
      panel.showPopover()
      await new Promise(requestAnimationFrame)
      const canvas = panel.querySelector('canvas')!
      expect(canvas.width).toBe(Math.round(184 * Math.min(devicePixelRatio, 3)))
      expect(Number(getComputedStyle(canvas).zIndex)).toBeLessThan(-1)
      expect(getComputedStyle(panel).backdropFilter).toBe('none')
      panel.hidePopover()
      expect(panel.querySelector('canvas')).toBeNull()
    }
  } finally {
    events.abort()
    host.remove()
  }
})

it('tapers the glass reflection toward the corners without an inset ring', async () => {
  const { glass, release, scope } = fixture()
  try {
    glass.style.borderRadius = '16px'
    await expect.poll(() => pixel(glass)[0]).toBeGreaterThan(230)
    const canvas = glass.querySelector('canvas')!
    const ctx = canvas.getContext('2d')!
    const green = (x: number, y: number) => ctx.getImageData(x, y, 1, 1).data[1]
    const middle = canvas.width / 2
    const top = green(middle, 0)
    expect(top).toBeGreaterThan(green(canvas.width * 0.15, 0))
    expect(top).toBeGreaterThan(green(middle, canvas.height / 2))
    expect(Math.abs(top - green(middle, canvas.height - 1))).toBeLessThan(3)
    expect(getComputedStyle(glass).boxShadow).not.toContain('inset')
  } finally {
    release()
    scope.remove()
  }
})

it('samples visible children of display contents wrappers', async () => {
  const { glass, rows, release, scope } = fixture()
  try {
    const wrapper = document.createElement('span')
    wrapper.style.display = 'contents'
    rows.before(wrapper)
    wrapper.append(rows)
    await expect.poll(() => pixel(glass)[1]).toBeLessThan(30)
  } finally {
    release()
    scope.remove()
  }
})
