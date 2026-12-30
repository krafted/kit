import { useFeedback } from '../../lib/useFeedback'
import { FileIcon } from './FileIcon'
import { Check, Copy } from 'lucide-react'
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
    <div data-numbered={numbered} data-source={value} className={filename ? 'snippet' : 'command'}>
      <Heading filename={filename} markup={markup} />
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
function hiddenHeading(filename: string, markup?: string) {
  return markup || filename === 'install.sh'
}
function Heading({ filename, markup }: { filename?: string; markup?: string }) {
  if (!filename) return null
  if (hiddenHeading(filename, markup)) return null
  return (
    <div className="snippet-heading">
      <FileIcon name={filename} />
      {filename}
    </div>
  )
}
function CopyButton({ value }: { value: string }) {
  const { state, run } = useFeedback()
  const status = { idle: 'Copy code', pending: 'Copying…', success: 'Copied', error: 'Copy failed' }[state]
  const copy = () => run(() => navigator.clipboard.writeText(value))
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
        <FileIcon name="install.sh" />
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
