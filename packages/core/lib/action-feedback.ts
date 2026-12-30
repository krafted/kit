export type FeedbackState = 'idle' | 'pending' | 'success' | 'error'
export type FeedbackOptions = { duration?: number; onError?: (error: unknown) => void }

/** Drive any combination of label, icon and live status from the same result. */
export function actionFeedback(change: (state: FeedbackState) => void, options: FeedbackOptions = {}) {
  let timer: ReturnType<typeof setTimeout> | undefined
  let version = 0
  let pending = false
  function cancel() {
    version++
    pending = false
    clearTimeout(timer)
  }
  function finish(current: number, state: 'success' | 'error') {
    if (current !== version) return
    pending = false
    timer = setTimeout(() => change('idle'), options.duration ?? 1800)
    change(state)
  }
  function fail(current: number, error: unknown) {
    if (current !== version) return
    finish(current, 'error')
    options.onError?.(error)
  }
  async function run(action: () => unknown) {
    if (pending) return
    cancel()
    const current = version
    pending = true
    change('pending')
    try {
      await action()
    } catch (error) {
      return fail(current, error)
    }
    finish(current, 'success')
  }
  function reset() {
    cancel()
    change('idle')
  }
  return { run, reset, dispose: cancel }
}
