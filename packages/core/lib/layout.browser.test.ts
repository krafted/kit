import { it, expect } from 'vitest'
import { observeLayout } from './layout'
import '../components/composer/composer.css'

it('shows the initial add-on without an entrance, then enables transitions for changes', async () => {
  const form = document.body.appendChild(document.createElement('form'))
  form.className = 'ak-composer'
  form.innerHTML = '<div class="ak-addon"><div style="height:40px"></div></div><div class="ak-box"></div>'
  const addon = form.firstElementChild as HTMLElement
  const release = observeLayout(form)
  try {
    expect(form.dataset.addon).toBe('open')
    expect(getComputedStyle(addon).opacity).toBe('1')
    expect(getComputedStyle(addon).transitionDuration).toBe('0s')
    await expect.poll(() => form.hasAttribute('data-layout-ready')).toBe(true)
    expect(addon.getAnimations()).toHaveLength(0)
    addon.replaceChildren()
    await expect.poll(() => form.dataset.addon).toBe('closed')
    expect(getComputedStyle(addon).transitionProperty).toContain('opacity')
  } finally {
    release()
    form.remove()
  }
})
