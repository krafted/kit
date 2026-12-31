import { useLayoutEffect, useRef, useState } from 'react'
import type { Entry } from '../components/Queue'

const initial: Entry[] = [
  { id: 1, text: 'Update the changelog with the new features.' },
  { id: 2, text: 'Run the tests before committing.' },
]
export function useDemo(seed = initial) {
  const compose = useDraft()
  const [entries, set] = useState(seed)
  const [busy, run] = useState(true)
  const [notice, say] = useState('')
  const editing = useEdit(entries, set, say)
  const field = useRef<HTMLTextAreaElement>(null)
  const send = useSend(compose, busy, run, set, say)
  const reorder = (from: number, to: number) => set((list) => moveItem(list, from, to))
  function remove(id: number) {
    set((list) => list.filter((entry) => entry.id !== id))
    say('Message removed')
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
  function reset() {
    set(seed)
    run(true)
    editing.cancel()
    say('')
    compose.clear()
  }
  useLayoutEffect(() => {
    if (editing.active) field.current?.focus()
  }, [editing.active])
  const queue = { entries, remove, edit: editing.start, steer, reorder }
  const active = editing.active ? { ...editing, send: editing.save } : { ...compose, send }
  return { ...active, queue, busy, stop, field, reset, notice, say, editing }
}
function useSend(
  compose: ReturnType<typeof useDraft>,
  busy: boolean,
  run: (v: boolean) => void,
  set: React.Dispatch<React.SetStateAction<Entry[]>>,
  say: (v: string) => void,
) {
  const next = useRef(3)
  return function send() {
    const text = compose.draft.trim()
    if (!text) return
    if (busy) {
      const id = next.current++
      set((list) => [...list, { id, text, files: compose.files }])
      say('Message queued')
    } else {
      run(true)
      say('Message sent')
    }
    compose.clear()
  }
}

function useEdit(
  entries: Entry[],
  set: React.Dispatch<React.SetStateAction<Entry[]>>,
  say: (message: string) => void,
) {
  const [id, select] = useState<number>()
  const edit = useDraft()
  function start(entry: Entry) {
    select(entry.id)
    edit.attach(entry.files ?? [])
    edit.write(entry.text)
    say('')
  }
  function cancel() {
    select(undefined)
    edit.clear()
    say('Edit cancelled')
  }
  function save() {
    const text = edit.draft.trim()
    if (!text) return
    set((list) => list.map((entry) => (entry.id === id ? { ...entry, text, files: edit.files } : entry)))
    select(undefined)
    edit.clear()
    say('Message saved')
  }
  const position = entries.findIndex((entry) => entry.id === id) + 1
  return { ...edit, active: id !== undefined, start, cancel, save, position }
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
