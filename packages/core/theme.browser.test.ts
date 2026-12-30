import { expect, it } from 'vitest'
import { buttonVariants } from './components/button/button'
import './components/tabs/tabs'
import './components/composer/composer.css'

it('resolves the active color scheme and scoped overrides without remounting', () => {
  const scope = document.body.appendChild(document.createElement('section'))
  const button = scope.appendChild(document.createElement('button'))
  button.className = buttonVariants({ variant: 'primary' })
  try {
    scope.style.colorScheme = 'dark'
    expect(getComputedStyle(button).backgroundColor).toBe('rgb(255, 255, 255)')
    scope.style.colorScheme = 'light'
    expect(getComputedStyle(button).backgroundColor).toBe('rgb(24, 24, 24)')
    scope.style.cssText = '--primary:#123456;--radius-md:13px;--text-sm:15px'
    const style = getComputedStyle(button)
    expect(style.backgroundColor).toBe('rgb(18, 52, 86)')
    expect(style.borderTopLeftRadius).toBe('13px')
    expect(style.fontSize).toBe('15px')
  } finally {
    scope.remove()
  }
})

it('keeps per-component settings above shared defaults', () => {
  const scope = document.body.appendChild(document.createElement('div'))
  scope.style.cssText = '--selected:#123456;--accent:#13579b'
  scope.innerHTML =
    '<div data-tabs-list><button role="tab" aria-selected="true">Files</button></div><div class="ak-composer"></div>'
  const tab = scope.querySelector('button')!
  try {
    expect(getComputedStyle(tab).backgroundColor).toBe('rgb(18, 52, 86)')
    scope.style.setProperty('--tabs-active', '#102030')
    expect(getComputedStyle(tab).backgroundColor).toBe('rgb(16, 32, 48)')
    expect(getComputedStyle(scope.lastElementChild!).getPropertyValue('--ak-glow').trim()).toBe('#13579b')
  } finally {
    scope.remove()
  }
})
