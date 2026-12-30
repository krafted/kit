import { Hint } from './Hint'
import { Truncate } from '@kit/react/truncate'
import { useState, useLayoutEffect } from 'react'
import { CornerDownRight, ListTodo, Pencil, Trash2 } from 'lucide-react'
export type Entry = { id: number; text: string }
type Props = {
  entries: Entry[]
  remove: (id: number) => void
  edit: (item: Entry) => void
  steer: (item: Entry) => void
}
export function Queue({ entries, edit, steer, remove }: Props) {
  const [last, remember] = useState(entries)
  useLayoutEffect(() => {
    if (entries.length) remember(entries)
  }, [entries])

  const leaving = entries.length === 0
  const visible = leaving ? last : entries
  if (!visible.length) return null
  return (
    <ol aria-label="Queued messages" className="queue" inert={leaving} onAnimationEnd={() => remember([])}>
      {visible.map((item, index) => (
        <li key={item.id}>
          <ListTodo />
          <Truncate>{item.text}</Truncate>
          <Hint label="Use immediately">
            <button
              type="button"
              className="steer"
              aria-label={`Steer with message ${index + 1}`}
              onClick={() => steer(item)}
            >
              <CornerDownRight />
              Steer
            </button>
          </Hint>
          <Hint label="Edit message">
            <button type="button" aria-label={`Edit message ${index + 1}`} onClick={() => edit(item)}>
              <Pencil />
            </button>
          </Hint>
          <Hint label="Delete message">
            <button type="button" aria-label={`Delete message ${index + 1}`} onClick={() => remove(item.id)}>
              <Trash2 />
            </button>
          </Hint>
        </li>
      ))}
    </ol>
  )
}
