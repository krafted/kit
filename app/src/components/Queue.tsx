import { CornerDownRight, ListTodo, Pencil, Trash2 } from 'lucide-react'
export type Entry = { id: number; text: string }
type Props = {
  entries: Entry[]
  remove: (id: number) => void
  edit: (item: Entry) => void
  steer: (item: Entry) => void
}
export function Queue({ entries, edit, steer, remove }: Props) {
  return (
    <ol aria-label="Queued messages" className="queue">
      {entries.map((item, index) => (
        <li key={item.id}>
          <ListTodo />
          <span title={item.text}>{item.text}</span>
          <button
            type="button"
            aria-label={`Steer with message ${index + 1}`}
            title="Use immediately"
            onClick={() => steer(item)}
          >
            <CornerDownRight />
            Steer
          </button>
          <button type="button" aria-label={`Edit message ${index + 1}`} onClick={() => edit(item)}>
            <Pencil />
          </button>
          <button type="button" aria-label={`Delete message ${index + 1}`} onClick={() => remove(item.id)}>
            <Trash2 />
          </button>
        </li>
      ))}
    </ol>
  )
}
