import { useRef, useState } from 'react'
import type { Entry } from '../components/Queue'
const initial = [
  { id: 1, text: 'First queued follow-up: please also update the changelog.' },
  { id: 2, text: 'Second queued follow-up.' },
]
export function useDemo() {
  const [entries, set] = useState(initial)
  const [busy, run] = useState(true)
  const [notice, say] = useState('')
  const [draft, write] = useState('')
  const field = useRef<HTMLTextAreaElement>(null)
  const next = useRef(3)
  function remove(id: number) {
    set((list) => list.filter((entry) => entry.id !== id))
    say('Message removed')
  }
  function edit(entry: Entry) {
    remove(entry.id)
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
      set((list) => [...list, { id, text }])
      say('Message queued')
    } else {
      run(true)
      say('Message sent')
    }
    write('')
  }
  function reset() {
    set(initial)
    run(true)
    say('')
    write('')
  }
  const queue = { entries, remove, edit, steer }
  return { queue, busy, stop, draft, write, field, send, reset, notice, say }
}
