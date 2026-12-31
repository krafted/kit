import { it, expect } from 'vitest'
import { buttonVariants } from './button'
it('scales button typography with its height', () => {
  const button = document.body.appendChild(document.createElement('button'))
  try {
    for (const [size, font] of [
      ['sm', 12],
      ['md', 14],
      ['lg', 16],
    ] as const) {
      button.className = buttonVariants({ size })
      expect(getComputedStyle(button).fontSize).toBe(font + 'px')
    }
  } finally {
    button.remove()
  }
})
