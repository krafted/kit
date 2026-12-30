import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { Button, buttonVariants } from './button'

const variants = ['ghost', 'outline', 'secondary', 'primary'] as const
const shapes = ['circle', 'squircle', 'square', 'rectangle', 'pill'] as const
const sizes = { sm: 30, md: 36, lg: 44 } as const

it('supports all 60 style combinations and a medium primary default', () => {
  const host = document.body.appendChild(document.createElement('div'))
  host.style.colorScheme = 'dark'
  const button = host.appendChild(document.createElement('button'))
  try {
    button.className = buttonVariants()
    expect(getComputedStyle(button).backgroundColor).toBe('rgb(255, 255, 255)')
    expect(button.offsetHeight).toBe(36)
    for (const variant of variants) checkVariant(button, variant)
  } finally {
    host.remove()
  }
})
function checkVariant(button: HTMLButtonElement, variant: (typeof variants)[number]) {
  for (const shape of shapes) {
    for (const size of Object.keys(sizes) as (keyof typeof sizes)[]) {
      button.className = buttonVariants({ variant, shape, size })
      expect(button.offsetHeight).toBe(sizes[size])
      checkShape(button, shape)
    }
  }
}
function checkShape(button: HTMLButtonElement, shape: string) {
  if (['square', 'circle', 'squircle'].includes(shape)) expect(button.offsetWidth).toBe(button.offsetHeight)
}
it('styles a slotted anchor and gives keyboard focus a matching offset ring', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    root.render(
      <>
        <Button asChild variant="ghost">
          <a href="#test">Open</a>
        </Button>
        <Button variant="ghost">Next</Button>
      </>,
    )
    await expect.poll(() => host.querySelector('a')?.getAttribute('data-slot')).toBe('button')
    const link = host.querySelector('a')!
    const button = host.querySelector('button')!
    expect(link.className).toBe(button.className)
    link.focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(button)
    const style = getComputedStyle(button)
    expect(style.outlineOffset).toBe('2px')
    expect(style.outlineColor).toBe(style.backgroundColor)
    expect(style.outlineStyle).toBe('solid')
  } finally {
    root.unmount()
    host.remove()
  }
})
