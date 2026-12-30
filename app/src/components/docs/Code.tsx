import { Check, Copy, Terminal } from 'lucide-react'
import { useState } from 'react'
import { ReadableCode } from '../ReadableCode'
export function Code({
  value,
  filename,
  numbered,
}: {
  value: string
  filename?: string
  numbered?: boolean
}) {
  return (
    <div data-source={value} className={filename ? 'snippet' : 'command'}>
      {filename ? (
        <ReadableCode key={value} name={filename} contents={value} numbered={numbered} />
      ) : (
        <pre tabIndex={0}>
          <code>
            <b>bunx</b>
            {value.slice(4, value.lastIndexOf('/') + 1)}
            <wbr />
            {value.slice(value.lastIndexOf('/') + 1)}
          </code>
        </pre>
      )}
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

const runners = { pnpm: 'pnpm dlx', npm: 'npx', yarn: 'yarn dlx', bun: 'bunx' }
const installers = ['pnpm add', 'npm install', 'yarn add', 'bun add']
export function TerminalCommand({ command = '', packages }: { command?: string; packages?: string }) {
  const [selected, set] = useState(0)
  const runner = Object.values(runners)[selected]
  const value = packages ? installers[selected] + ' ' + packages : command.replace('bunx', runner)
  return (
    <div className="terminal">
      <div role="group" aria-label="Package manager">
        <Terminal size={16} />
        {Object.keys(runners).map((key, index) => (
          <button key={key} aria-pressed={selected === index} onClick={() => set(index)}>
            {key}
          </button>
        ))}
      </div>
      <Code filename="install.sh" value={value} />
    </div>
  )
}
