import { createContext, useLayoutEffect, useRef, useState } from 'react'

type Palette = 'light' | 'dark'
export const Theme = createContext<Palette>('dark')
const key = 'kit.theme'
const query = '(prefers-color-scheme: light)'

// Run before styles or React load. Only explicit choices go in storage.
export const themeScript = `(() => {
  let choice
  try { choice = localStorage.getItem('${key}') } catch {}
  const light = choice === 'light' || (choice !== 'dark' && matchMedia('${query}').matches)
  document.documentElement.dataset.light = String(light)
})()`

function preference() {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function isLight(choice: string | null, systemLight: boolean) {
  return choice === 'light' || (choice !== 'dark' && systemLight)
}

export function useTheme() {
  const [light, setLight] = useState(false)
  const choice = useRef<string | null>(null)

  function apply(value: boolean) {
    document.documentElement.dataset.light = String(value)
    setLight(value)
  }

  useLayoutEffect(() => {
    const system = matchMedia(query)
    function sync() {
      apply(isLight(choice.current, system.matches))
    }
    function restore() {
      choice.current = preference()
      sync()
    }
    function storage(event: StorageEvent) {
      if (event.key && event.key !== key) return
      restore()
    }
    restore()
    system.addEventListener('change', sync)
    window.addEventListener('storage', storage)
    return () => {
      system.removeEventListener('change', sync)
      window.removeEventListener('storage', storage)
    }
  }, [])

  function toggle() {
    const next = light ? 'dark' : 'light'
    choice.current = next
    apply(!light)
    try {
      localStorage.setItem(key, next)
    } catch {
      // Keep the choice in memory when storage is unavailable.
    }
  }
  return { light, toggle }
}
