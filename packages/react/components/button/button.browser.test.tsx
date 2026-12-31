import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { Button, buttonVariants } from './button'

const variants = ['ghost', 'outline', 'secondary', 'primary', 'destructive'] as const
const shapes = ['circle', 'squircle', 'square', 'rectangle', 'pill'] as const
const sizes = { sm: 30, md: 36, lg: 44 } as const

it('supports all 75 style combinations and a medium primary default', () => {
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
  const style = getComputedStyle(button)
  if (['square', 'rectangle'].includes(shape)) expect(style.borderRadius).toBe('8px')
  checkSquircle(shape, style)
  if (['square', 'circle', 'squircle'].includes(shape)) expect(button.offsetWidth).toBe(button.offsetHeight)
}
function checkSquircle(shape: string, style: CSSStyleDeclaration) {
  if (shape !== 'squircle') return
  if (!CSS.supports('corner-shape', 'squircle')) {
    expect(style.borderRadius).toBe('28%')
    return
  }
  expect(style.borderRadius).toBe('50%')
  expect(['squircle', 'superellipse(2)']).toContain(style.getPropertyValue('corner-shape'))
}
it.each(['dark', 'light'])('matches the outline border to the secondary fill in %s mode', (scheme) => {
  const button = document.body.appendChild(document.createElement('button'))
  try {
    button.style.colorScheme = scheme
    button.className = buttonVariants({ variant: 'secondary' })
    const fill = getComputedStyle(button).backgroundColor
    button.className = buttonVariants({ variant: 'outline' })
    expect(getComputedStyle(button).borderTopColor).toBe(fill)
  } finally {
    button.remove()
  }
})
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

it('composes child styles, handlers and React 19 ref cleanup', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const calls: string[] = []
  const ref = { current: null as HTMLButtonElement | null }
  try {
    root.render(
      <Button
        asChild
        ref={ref}
        className="outer"
        style={{ color: 'red', opacity: 0.8 }}
        onClick={() => calls.push('outer')}
      >
        <button
          className="inner"
          style={{ color: 'blue' }}
          ref={() => () => {
            calls.push('cleanup')
          }}
          onClick={() => calls.push('inner')}
        >
          Save
        </button>
      </Button>,
    )
    await expect.poll(() => ref.current).toBeTruthy()
    const button = host.querySelector('button')!
    expect(ref.current).toBe(button)
    expect(button.classList.contains('outer')).toBe(true)
    expect(button.classList.contains('inner')).toBe(true)
    expect(button.style.color).toBe('blue')
    expect(button.style.opacity).toBe('0.8')
    await userEvent.click(button)
    expect(calls).toEqual(['inner', 'outer'])
  } finally {
    root.unmount()
    host.remove()
  }
  expect(ref.current).toBeNull()
  expect(calls.at(-1)).toBe('cleanup')
})

it('keeps a loading child link out of the tab order', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    root.render(
      <Button asChild loading>
        <a href="#loading">Save</a>
      </Button>,
    )
    await expect.poll(() => host.querySelector('a')?.inert).toBe(true)
    const link = host.querySelector('a')!
    link.focus()
    expect(document.activeElement).not.toBe(link)
    expect(link.getAttribute('aria-disabled')).toBe('true')
    expect(link.getAttribute('aria-busy')).toBe('true')
  } finally {
    root.unmount()
    host.remove()
  }
})
