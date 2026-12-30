import { Tabs } from '@kit/react/tabs'
import { useFeedback } from '../../lib/useFeedback'
import { FileIcon } from './FileIcon'
import { Check, Copy } from 'lucide-react'
import { usePackageManager } from '../../lib/preferences'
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
  const [{ name: selected }, set] = usePackageManager()
  return (
    <Tabs.Root variant="underline" className="terminal" value={selected} onValueChange={set}>
      <Tabs.Bar>
        <FileIcon name="install.sh" />
        <Tabs.List className="docs-tab-list" aria-label="Package manager">
          {managers.map(({ name }) => (
            <Tabs.Trigger key={name} value={name} aria-selected={selected === name}>
              {name}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </Tabs.Bar>
      {managers.map(({ name, install, runner }) => (
        <Tabs.Content key={name} value={name} hidden={name !== selected}>
          {name === selected && (
            <Code
              filename="install.sh"
              value={packages ? install + ' ' + packages : command.replace('bunx', runner)}
            />
          )}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  )
}
