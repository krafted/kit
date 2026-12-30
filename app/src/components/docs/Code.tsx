import { Check, Copy, Terminal } from 'lucide-react'
import { useState } from 'react'
import { managers } from '../../lib/snippets'
import { ReadableCode } from '../ReadableCode'
export function Code({
  value,
  filename,
  numbered,
  markup,
}: {
  value: string
  filename?: string
  numbered?: boolean
  markup?: string
}) {
  return (
    <div data-source={value} className={filename ? 'snippet' : 'command'}>
      <ReadableCode
        key={value}
        name={filename ?? 'quick.sh'}
        contents={value}
        numbered={numbered}
        markup={markup}
      />
      <CopyButton value={value} />
    </div>
  )
}
function CopyButton({ value }: { value: string }) {
  const [status, set] = useState('Copy code')
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      set('Copied')
    } catch {
      set('Select and copy manually')
    }
    setTimeout(() => set('Copy code'), 2200)
  }
  return (
    <>
      <button onClick={copy} aria-label={status} title={status}>
        {status === 'Copied' ? <Check /> : <Copy />}
      </button>
      <span role="status">{status !== 'Copy code' && status}</span>
    </>
  )
}

export function TerminalCommand({ command = '', packages }: { command?: string; packages?: string }) {
  const [selected, set] = useState(0)
  const { runner, install } = managers[selected]
  const value = packages ? install + ' ' + packages : command.replace('bunx', runner)
  return (
    <div className="terminal">
      <div role="group" aria-label="Package manager">
        <Terminal size={16} />
        {managers.map(({ name: key }, index) => (
          <button key={key} aria-pressed={selected === index} onClick={() => set(index)}>
            {key}
          </button>
        ))}
      </div>
      <Code filename="install.sh" value={value} />
    </div>
  )
}
