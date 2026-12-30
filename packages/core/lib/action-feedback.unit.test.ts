import { expect, it, vi, afterEach } from 'vitest'
import { actionFeedback, type FeedbackState } from './action-feedback'

afterEach(() => {
  vi.useRealTimers()
})

it('waits for completion, ignores concurrent calls and resets after the latest result', async () => {
  vi.useFakeTimers()
  const states: FeedbackState[] = []
  const feedback = actionFeedback((state) => states.push(state))
  const action = vi.fn()
  const run = feedback.run(action)
  await feedback.run(action)
  expect(action).toHaveBeenCalledOnce()
  expect(states).toEqual(['pending', 'success'])
  await run
  vi.advanceTimersByTime(1000)
  await feedback.run(action)
  vi.advanceTimersByTime(1799)
  expect(states.at(-1)).toBe('success')
  vi.advanceTimersByTime(1)
  expect(states.at(-1)).toBe('idle')
})
it('shows failure instead of a false success and ignores disposed work', async () => {
  const notify = vi.fn()
  const onError = vi.fn()
  const feedback = actionFeedback(notify, { onError })
  await feedback.run(() => Promise.reject('denied'))
  expect(notify).toHaveBeenLastCalledWith('error')
  expect(onError).toHaveBeenCalledWith('denied')
  feedback.reset()
  expect(notify).toHaveBeenLastCalledWith('idle')
  const done = feedback.run(() => Promise.resolve())
  feedback.dispose()
  await done
  expect(notify).not.toHaveBeenCalledWith('success')
})
