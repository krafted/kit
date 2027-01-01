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
it('opts into glass without changing the hit area or losing the loading indicator', () => {
  const button = document.body.appendChild(document.createElement('button'))
  try {
    button.className = buttonVariants({ shape: 'circle', size: 'lg' })
    expect(button.classList.contains('kit-button-glass')).toBe(false)
    const height = button.offsetHeight
    button.className = buttonVariants({ material: 'glass', shape: 'circle', size: 'lg', loading: true })
    expect(button.offsetHeight).toBe(height)
    expect(getComputedStyle(button).backdropFilter).toContain('blur')
    expect(getComputedStyle(button, '::after').borderTopColor).not.toBe('rgba(0, 0, 0, 0)')
  } finally {
    button.remove()
  }
})
