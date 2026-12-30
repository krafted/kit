import { useRef, useState } from 'react'
import type { Entry } from '../components/Queue'
const initial: Entry[] = [
  { id: 1, text: 'Update the changelog with the new features.' },
  { id: 2, text: 'Run the tests before committing.' },
]
export function useDemo(seed = initial) {
  const { files, attach, draft, write, clear } = useDraft()
  const [entries, set] = useState(seed)
  const [busy, run] = useState(true)
  const [notice, say] = useState('')
  const field = useRef<HTMLTextAreaElement>(null)
  const next = useRef(3)
  const reorder = (from: number, to: number) => set((list) => moveItem(list, from, to))
  function remove(id: number) {
    set((list) => list.filter((entry) => entry.id !== id))
    say('Message removed')
  }
  function edit(entry: Entry) {
    remove(entry.id)
    attach(entry.files ?? [])
    write(entry.text)
    field.current?.focus()
    say('Editing message')
  }
  function steer(entry: Entry) {
    remove(entry.id)
    run(true)
    say('Steering with “' + entry.text + '”')
  }
  function stop() {
    run(false)
    say('Generation stopped')
  }
  function send() {
    const text = draft.trim()
    if (!text) return
    if (busy) {
      const id = next.current++
      set((list) => [...list, { id, text, files }])
      say('Message queued')
    } else {
      run(true)
      say('Message sent')
    }
    clear()
  }
  function reset() {
    set(seed)
    run(true)
    say('')
    clear()
  }
  const queue = { entries, remove, edit, steer, reorder }
  return { queue, attach, busy, stop, draft, write, field, send, reset, notice, say }
}

export function moveItem<T>(items: T[], from: number, to: number) {
  const next = items.slice()
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}
function useDraft() {
  const [files, attach] = useState<File[]>([])
  const [draft, write] = useState('')
  function clear() {
    attach([])
    write('')
  }
  return { files, attach, draft, write, clear }
}
