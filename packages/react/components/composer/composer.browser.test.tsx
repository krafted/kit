import { expect, it } from 'vitest'
import { composerTests } from '../../../core/lib/contract'
import { createRoot } from 'react-dom/client'
import { Composer } from './composer'
composerTests((el, { addon, disabled, ...props }) => {
  const root = createRoot(el)
  root.render(
    <Composer.Root {...props}>
      <Composer.Addon>{addon}</Composer.Addon>
      <Composer.Box>
        <Composer.Input aria-label="Prompt" />
        <Composer.Toolbar>
          <Composer.Action disabled={disabled} />
        </Composer.Toolbar>
      </Composer.Box>
    </Composer.Root>,
  )
  return () => root.unmount()
})

it('crossfades an empty prompt and leaves a focused draft untouched', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  function render(onStop?: () => void, placeholder?: string) {
    const props = placeholder ? { placeholder } : {}
    root.render(
      <Composer.Root onStop={onStop}>
        <Composer.Box>
          <Composer.Input {...props} />
        </Composer.Box>
      </Composer.Root>,
    )
  }
  try {
    render()
    await expect.poll(() => host.querySelector('textarea')).toBeTruthy()
    const field = host.querySelector('textarea')!
    field.focus()
    render(() => {})
    await expect.poll(() => host.querySelector('.ak-prompt')?.childElementCount).toBe(2)
    field.value = 'draft'
    field.dispatchEvent(new Event('input', { bubbles: true }))
    expect(host.querySelector('.ak-prompt')).toBeNull()
    render(undefined, 'Custom prompt')
    await expect.poll(() => field.placeholder).toBe('Custom prompt')
    expect(field.value).toBe('draft')
    expect(document.activeElement).toBe(field)
    expect(host.querySelector('.ak-prompt')).toBeNull()
  } finally {
    root.unmount()
    host.remove()
  }
})
