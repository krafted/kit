import { Button } from '@kit/react/button'
import { Hint } from '../Hint'
import { SegmentedControl } from '@kit/react/segmented-control'
import { useFeedback } from '../../lib/useFeedback'
import { FileIcon } from './FileIcon'
import { Check, Copy, WrapText } from 'lucide-react'
import { useCodeWrap, usePackageManager } from '../../lib/preferences'
import { managers } from '../../lib/snippets'
import { ReadableCode } from '../ReadableCode'
export function Code({
  value,
  filename,
  numbered,
  live,
  markup,
}: {
  value: string
  filename?: string
  numbered?: boolean
  live?: boolean
  markup?: string
}) {
  const [wrap, toggle] = useCodeWrap(filename)
  return (
    <div data-numbered={numbered} data-source={value} className={filename ? 'snippet' : 'command'}>
      <Heading filename={filename} markup={markup} />
      <ReadableCode
        live={live}
        wrap={wrap}
        key={value}
        name={filename ?? 'quick.sh'}
        contents={value}
        numbered={numbered}
        markup={markup}
      />
      <div className="code-actions">
        <WrapButton wrap={wrap} toggle={toggle} />
        <CopyButton value={value} />
      </div>
    </div>
  )
}
function WrapButton({ wrap, toggle }: { wrap: boolean; toggle: () => void }) {
  return (
    <Hint label={wrap ? 'Disable line wrapping' : 'Wrap lines'}>
      <Button
        size="sm"
        shape="square"
        variant="ghost"
        aria-label="Wrap lines"
        aria-pressed={wrap}
        onClick={toggle}
      >
        <WrapText aria-hidden />
      </Button>
    </Hint>
  )
}
function hiddenHeading(filename: string, markup?: string) {
  return markup || ['install.sh', 'quick.sh'].includes(filename)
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
      <Hint label={status}>
        <Button size="sm" shape="square" variant="ghost" onClick={copy} aria-label={status}>
          {status === 'Copied' ? <Check /> : <Copy />}
        </Button>
      </Hint>
      <span role="status">{status !== 'Copy code' && status}</span>
    </>
  )
}

function commandText(manager: (typeof managers)[number], command: string, packages?: string) {
  return packages ? manager.install + ' ' + packages : command.replace('bunx', manager.runner)
}
export function TerminalCommand({
  command = '',
  packages,
  filename = 'install.sh',
}: {
  command?: string
  packages?: string
  filename?: 'quick.sh' | 'install.sh'
}) {
  const [manager, set] = usePackageManager()
  return (
    <div className="terminal">
      <div className="terminal-bar">
        <FileIcon name="install.sh" />
        <SegmentedControl.Root aria-label="Package manager" value={manager.name} onValueChange={set}>
          {managers.map(({ name }) => (
            <SegmentedControl.Item key={name} value={name} aria-checked={manager.name === name}>
              {name}
            </SegmentedControl.Item>
          ))}
        </SegmentedControl.Root>
      </div>
      <Code filename={filename} value={commandText(manager, command, packages)} />
    </div>
  )
}
