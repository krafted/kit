import { useEffect, useState } from 'react'

export const words = [
  'Thinking',
  'Pondering',
  'Exploring',
  'Sketching',
  'Connecting',
  'Untangling',
  'Refining',
  'Polishing',
]

export function useShimmerWord(paused: boolean) {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (paused) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
    let timer: number | undefined
    function sync() {
      clearInterval(timer)
      if (reduced.matches || document.hidden) return
      timer = window.setInterval(() => setIndex((current) => (current + 1) % words.length), 3000)
    }
    sync()
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearInterval(timer)
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [paused])
  return words[index] + '…'
}
