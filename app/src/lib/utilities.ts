export const utilities = ['confirm-action', 'action-feedback'] as const
export type Utility = (typeof utilities)[number]
export const titles = { 'confirm-action': 'Confirm Action', 'action-feedback': 'Action Feedback' }
export const utilityCommand = (name: Utility) =>
  'bunx shadcn@latest add https://kit.krafted.dev/r/' + name + '.json'
export const samples = {
  'confirm-action': `import { confirmAction } from "@/lib/confirm-action"

const remove = document.querySelector<HTMLButtonElement>("#delete")!
const detach = confirmAction(remove, {
  confirmText: "Confirm delete",
  timeout: 3000,
})
// Keep the action on the normal click handler.
remove.onclick = () => removeDraft()

const clear = document.querySelector<HTMLButtonElement>("#clear")!
const release = confirmAction(clear, {
  mode: "hold",
  duration: 800,
})
clear.onclick = () => clearDrafts()

// Call detach() and release() on unmount.`,
  'action-feedback': `import { actionFeedback } from "@/lib/action-feedback"

const button = document.querySelector<HTMLButtonElement>("#copy")!
const labels = {
  idle: "Copy", pending: "Copying…",
  success: "Copied", error: "Try again",
}
const feedback = actionFeedback(state => {
  button.dataset.state = state
  button.querySelector("[data-label]")!.textContent = labels[state]
  for (const icon of button.querySelectorAll<HTMLElement>("[data-icon]")) {
    icon.hidden = icon.dataset.icon !== state
  }
})

button.onclick = () => feedback.run(() =>
  navigator.clipboard.writeText("Hello from Kit")
)
// Call feedback.dispose() on unmount.`,
}
