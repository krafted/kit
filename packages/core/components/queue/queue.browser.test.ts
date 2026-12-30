import { userEvent } from 'vitest/browser'
import { expect, it, vi } from 'vitest'
import { connectQueue, classes } from './queue'

function mount() {
  const root = document.createElement('div')
  root.className = classes.root
  root.dataset.queue = ''
  root.innerHTML =
    ['Notes', 'Tests', 'Build']
      .map(
        (label) =>
          '<div data-queue-item class="' +
          classes.item +
          '"><button data-queue-handle>' +
          label +
          '</button></div>',
      )
      .join('') + '<span data-queue-status role="status"></span>'
  document.body.append(root)
  const move = vi.fn()
  const dispose = connectQueue(root, move)
  return {
    root,
    move,
    buttons: root.querySelectorAll('button'),
    cleanup() {
      dispose()
      root.remove()
    },
  }
}

it('supports two-tap moves, cancellation and keyboard boundaries', async () => {
  const { buttons, move, cleanup } = mount()
  try {
    await userEvent.click(buttons[0])
    expect(buttons[0].ariaPressed).toBe('true')
    await userEvent.keyboard('{Escape}{ArrowUp}')
    expect(buttons[0].ariaPressed).toBe('false')
    expect(move).not.toHaveBeenCalled()
    await userEvent.keyboard('{ArrowDown}')
    expect(move).toHaveBeenCalledWith(0, 1)
    await userEvent.click(buttons[2])
    await userEvent.click(buttons[0])
    expect(move).toHaveBeenLastCalledWith(2, 0)
    expect(move).toHaveBeenCalledTimes(2)
  } finally {
    cleanup()
  }
})
it('commits once when dragging across rows and clears the ghost', async () => {
  const { root, buttons, move, cleanup } = mount()
  try {
    await userEvent.dragAndDrop(buttons[0], buttons[2])
    expect(move).toHaveBeenCalledExactlyOnceWith(0, 2)
    expect(root.querySelector('[data-queue-ghost]')).toBeNull()
    expect(root.hasAttribute('data-queue-dragging')).toBe(false)
    expect(root.querySelector('[role=status]')?.textContent).toContain('3 of 3')
  } finally {
    cleanup()
  }
})

it('opens a gap above the first row when dragging the second upward', async () => {
  const { root, buttons, move, cleanup } = mount()
  try {
    const first = buttons[0].parentElement!
    const distance = buttons[1].parentElement!.offsetHeight
    let preview = ''
    root.addEventListener(
      'pointerup',
      () => {
        preview = first.style.translate
      },
      true,
    )
    await userEvent.dragAndDrop(buttons[1], buttons[0])
    expect(preview).toBe('0px ' + distance + 'px')
    expect(move).toHaveBeenCalledExactlyOnceWith(1, 0)
    expect(first.style.translate).toBe('')
  } finally {
    cleanup()
  }
})
