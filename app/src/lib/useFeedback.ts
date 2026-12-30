import { useEffect, useState } from 'react'
import { actionFeedback, type FeedbackState } from '@kit/core/action-feedback'

export function useFeedback() {
  const [state, set] = useState<FeedbackState>('idle')
  const [feedback] = useState(() => actionFeedback(set))
  useEffect(() => feedback.dispose, [feedback])
  return { state, run: feedback.run }
}
