import { expect, it } from 'vitest'
import { html, render } from 'lit'
import './button'
import '../tooltip/tooltip'
import '../badge/badge'
import '../glass/glass'
import '../kbd/kbd'

it('upgrades plain HTML and preserves slotted children', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  try {
    host.innerHTML =
      '<kit-glass><kit-badge variant="accent">New</kit-badge><kit-kbd keys=\'["Command","S"]\'></kit-kbd></kit-glass>'
    const glass = host.querySelector('kit-glass')!
    await glass.updateComplete
    const badge = host.querySelector('kit-badge')!
    expect(glass.shadowRoot!.querySelector('slot')!.assignedElements()).toContain(badge)
    expect(badge.textContent).toBe('New')
    expect(host.querySelectorAll('kbd')).toHaveLength(2)
    const before = badge.className
    badge.variant = 'default'
    await badge.updateComplete
    expect(badge.className).not.toEqual(before)
  } finally {
    host.remove()
  }
})

it('retains bound content when switching between native buttons and links', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const set = (label: string, href?: string) =>
    render(html`<kit-button .href=${href}>${label}</kit-button>`, host)
  try {
    set('Open')
    const button = host.querySelector('kit-button')!
    await button.updateComplete
    expect(button.querySelector('button')!.innerText).toBe('Open')
    set('Read', '#read')
    await button.updateComplete
    expect(button.querySelector('a')!.innerText).toBe('Read')
    set('Save')
    await button.updateComplete
    expect(button.querySelector('button')!.innerText).toBe('Save')
  } finally {
    host.remove()
  }
})

it('describes the native button and releases tooltip listeners across reconnects', async () => {
  const tip = document.createElement('kit-tooltip')
  tip.innerHTML = '<kit-button>Save</kit-button><kit-tooltip-content>Save changes</kit-tooltip-content>'
  document.body.append(tip)
  try {
    const control = () => tip.querySelector('button')!
    await expect.poll(() => control()?.getAttribute('aria-describedby')).toBeTruthy()
    const id = control().getAttribute('aria-describedby')
    tip.remove()
    expect(control().hasAttribute('aria-describedby')).toBe(false)
    document.body.append(tip)
    await expect.poll(() => control().getAttribute('aria-describedby')).toBe(id)
  } finally {
    tip.remove()
  }
})
