import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { classes, connectPopover } from './popover'

it('flips near the top, offsets along the edge and scales from the trigger', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const button = host.appendChild(document.createElement('button'))
  button.type = 'button'
  button.style.cssText = 'position:fixed;top:10px;left:140px;width:60px;height:30px'
  const panel = host.appendChild(document.createElement('span'))
  panel.className = classes.content
  panel.popover = 'auto'
  panel.style.cssText = 'width:140px;height:80px'
  Object.assign(panel.dataset, { kitPopover: '', side: 'top', align: 'end', alignOffset: '24' })
  const stop = connectPopover(host)
  try {
    button.disabled = true
    button.click()
    expect(panel.matches(':popover-open')).toBe(false)
    button.disabled = false
    await userEvent.click(button)
    await expect.poll(() => panel.offsetTop).toBe(48)
    expect(panel.offsetLeft).toBe(84)
    expect(panel.style.transformOrigin).toBe('86px 0px')
    await userEvent.keyboard('{Escape}')
    expect(button.ariaExpanded).toBe('false')
  } finally {
    stop()
    host.remove()
  }
})
