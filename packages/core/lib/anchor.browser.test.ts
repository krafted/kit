import { expect, it, vi } from 'vitest'
import { placePanel } from './anchor'

function fixture() {
  const trigger = document.body.appendChild(document.createElement('button'))
  trigger.style.cssText = 'position:fixed;left:100px;top:100px;width:60px;height:30px;anchor-name:--existing'
  const panel = document.body.appendChild(document.createElement('div'))
  panel.popover = 'manual'
  panel.style.cssText = 'position:fixed;inset:auto;margin:0;width:80px;height:30px;padding:0;border:0'
  panel.showPopover()
  return {
    trigger,
    panel,
    dispose() {
      panel.hidePopover()
      panel.remove()
      trigger.remove()
    },
  }
}
it('follows a layout shift without a resize or scroll event and restores existing names', () => {
  const { trigger, panel, dispose } = fixture()
  try {
    placePanel(panel, trigger, { side: 'bottom', gap: 6 })
    expect(panel.style.left).toContain('anchor(')
    expect(panel.offsetTop).toBe(136)
    trigger.style.left = '165px'
    expect(panel.offsetLeft).toBe(155)
    panel.hidePopover()
    expect(trigger.style.getPropertyValue('anchor-name')).toBe('--existing')
  } finally {
    dispose()
  }
})
it('moves and releases the temporary anchor for a range or point', () => {
  const { panel, dispose } = fixture()
  const before = document.body.childElementCount
  panel.style.setProperty('position-anchor', '--previous')
  try {
    placePanel(panel, new DOMRect(120, 150), { side: 'point' })
    expect(panel.style.getPropertyValue('position-anchor')).toBe('--previous')
    expect(panel.offsetLeft).toBe(120)
    placePanel(panel, new DOMRect(145, 10), { side: 'point' })
    expect(panel.offsetLeft).toBe(145)
    expect(document.body.childElementCount).toBe(before + 1)
    panel.hidePopover()
    expect(document.body.childElementCount).toBe(before)
  } finally {
    dispose()
  }
})
it('clamps an unanchored panel on older browsers', () => {
  const { panel, dispose } = fixture()
  const support = vi.spyOn(CSS, 'supports').mockReturnValue(false)
  try {
    placePanel(panel, new DOMRect(0, 0), { side: 'top', gap: 10 })
    expect(panel.style.left).toBe('8px')
    expect(panel.style.top).toBe('8px')
  } finally {
    support.mockRestore()
    dispose()
  }
})

it('positions fixed popovers relative to a scrolled trigger and restores the panel anchor', () => {
  const { trigger, panel, dispose } = fixture()
  const scroller = document.body.appendChild(document.createElement('div'))
  scroller.style.cssText = 'position:fixed;top:50px;left:0;width:240px;height:180px;overflow:auto'
  const content = scroller.appendChild(document.createElement('div'))
  content.style.cssText = 'position:relative;height:3000px'
  content.append(trigger)
  trigger.style.position = 'absolute'
  trigger.style.top = '1450px'
  panel.style.setProperty('position-anchor', '--previous')
  try {
    scroller.scrollTop = 1400
    placePanel(panel, trigger, { side: 'center' })
    expect(panel.getBoundingClientRect().top).toBeCloseTo(trigger.getBoundingClientRect().top, 0)
    placePanel(panel, trigger, { side: 'top', gap: 6 })
    expect(panel.getBoundingClientRect().bottom).toBeCloseTo(trigger.getBoundingClientRect().top - 6, 0)
    panel.hidePopover()
    expect(panel.style.getPropertyValue('position-anchor')).toBe('--previous')
  } finally {
    dispose()
    scroller.remove()
  }
})
