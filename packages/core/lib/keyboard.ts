export function isSubmitKey(event: Pick<KeyboardEvent, 'key' | 'shiftKey' | 'isComposing'>) {
  return event.key === 'Enter' && !event.shiftKey && !event.isComposing
}

export function submitOnEnter(event: KeyboardEvent) {
  if (event.defaultPrevented || !isSubmitKey(event)) return
  event.preventDefault()
  const field = event.target as HTMLTextAreaElement
  submit(field)
}

function submit(field: HTMLTextAreaElement) {
  const form = field.form
  if (!form || form.querySelector('.ak-action[type=submit]:disabled')) return
  form.requestSubmit()
}

export function actionAttributes(stop: boolean) {
  return stop
    ? { 'aria-label': 'Stop generating', type: 'button' as const }
    : { 'aria-label': 'Send message', type: 'submit' as const }
}
