import { useSyncExternalStore } from 'react'
import { frameworks } from './frameworks'
import { managers } from './snippets'

function createPreference<T>(key: string, choices: readonly T[], id: (choice: T) => string) {
  const listeners = new Set<() => void>()
  let memory: string | undefined

  function read() {
    try {
      return memory ?? localStorage.getItem(key)
    } catch {
      return null
    }
  }

  function snapshot() {
    const value = read()
    return choices.find((choice) => id(choice) === value) ?? choices[0]
  }

  function save(value: string) {
    try {
      localStorage.setItem(key, value)
      memory = undefined
    } catch {
      memory = value
    }
    listeners.forEach((notify) => notify())
  }

  function subscribe(notify: () => void) {
    listeners.add(notify)
    window.addEventListener('storage', notify)
    return () => {
      listeners.delete(notify)
      window.removeEventListener('storage', notify)
    }
  }

  return function usePreference() {
    return [useSyncExternalStore(subscribe, snapshot, () => choices[0]), save] as const
  }
}

export const useFramework = createPreference('kit.framework', frameworks, (fw) => fw.id)
export const usePackageManager = createPreference('kit.packageManager', managers, (manager) => manager.name)

const useOverflow = createPreference('kit.codeOverflow', ['default', 'wrap', 'scroll'] as const, (v) => v)
export function useCodeWrap(filename?: string) {
  const [mode, save] = useOverflow()
  const wrap = mode === 'default' ? filename === 'quick.sh' : mode === 'wrap'
  return [wrap, () => save(wrap ? 'scroll' : 'wrap')] as const
}
