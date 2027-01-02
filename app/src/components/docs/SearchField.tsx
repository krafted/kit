import { Field } from '@kit/react/field'
import { Search } from 'lucide-react'
import { Example } from './examples/Example'
import './highlight-example.css'

type Props = { label: string; placeholder: string; value: string; change: (value: string) => void }

export function SearchField(props: Props) {
  return (
    <Example>
      <Field>
        <SearchInput {...props} />
      </Field>
    </Example>
  )
}

function SearchInput({ label, placeholder, value, change }: Props) {
  return (
    <label className="example-search">
      <Search size={15} aria-hidden />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => change(event.currentTarget.value)}
      />
    </label>
  )
}
