import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { ModelPicker } from './ModelPicker'

it('shows each model’s mark in the menu and follows the selection in the trigger', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    root.render(<ModelPicker />)
    const mark = () => host.querySelector<SVGElement>('.model [data-model-logo]')?.dataset.modelLogo
    await expect.poll(mark).toBe('aster')
    const trigger = host.querySelector<HTMLButtonElement>('.model')!
    for (const name of ['ember', 'cedar', 'aster']) {
      trigger.click()
      const choices = host.querySelectorAll<HTMLButtonElement>('[role=menuitemradio]')
      expect(choices).toHaveLength(3)
      const choice = Array.from(choices).find((item) =>
        item.querySelector('[data-model-logo="' + name + '"]'),
      )!
      choice.click()
      await expect.poll(mark).toBe(name)
      expect(choice.getAttribute('aria-checked')).toBe('true')
    }
  } finally {
    root.unmount()
    host.remove()
  }
})
