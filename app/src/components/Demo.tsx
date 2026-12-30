import { Hint } from './Hint'
import { PreviewControls, Choice } from './docs/PreviewControls'
import { Button } from '@kit/react/button'
import { Composer } from '@kit/react/composer'
import { ModelPicker } from './model-picker/ModelPicker'
import { Plus, RotateCcw } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { useDemo } from '../lib/useDemo'
import { Queue } from './Queue'
export type Size = 'default' | 'compact'
type Props = {
  children: ReactNode
  onReset?: () => void
  glow?: boolean
  size?: Size
  onSize?: (size: Size) => void
}
export function Demo({ children, onReset, glow, size, onSize }: Props) {
  const [local, change] = useState<Size>('default')
  const selected = size ?? local
  const d = useDemo()
  const [active, setLight] = useState(glow ?? true)
  function select(value: Size) {
    if (onSize) onSize(value)
    else change(value)
  }
  function reset() {
    d.reset()
    change('default')
    onReset?.()
    setLight(glow ?? true)
  }
  return (
    <section className="panel example" aria-label="Composer preview">
      <div className="panelhead">{children}</div>
      <Stage d={d} selected={selected} glow={active} />
      <ComposerControls value={selected} select={select} glow={active} toggle={setLight} reset={reset} />
    </section>
  )
}
export function Stage({
  d,
  addon,
  selected,
  glow,
}: {
  addon?: ReactNode
  d: ReturnType<typeof useDemo>
  selected: Size
  glow?: boolean
}) {
  const mode = demoMode(d.busy, d.stop)
  return (
    <div className="stage">
      <Composer.Root
        size={selected}
        glow={glow}
        onStop={mode.stop}
        onSubmit={(e) => {
          e.preventDefault()
          d.send()
        }}
      >
        <Composer.Addon>{addon === undefined ? <Queue {...d.queue} /> : addon}</Composer.Addon>
        <Composer.Box>
          <Composer.Input
            ref={d.field}
            value={d.draft}
            onChange={(e) => d.write(e.target.value)}
            placeholder={placeholder(selected, mode.placeholder)}
          />
          <Composer.Toolbar>
            <Tools say={d.say} attach={d.attach} />
            <span className="meter" role="img" aria-label={mode.status} />
            <Composer.Action />
          </Composer.Toolbar>
        </Composer.Box>
      </Composer.Root>
      <span className="notice" role="status">
        {d.notice}
      </span>
    </div>
  )
}
function Tools({ say, attach }: { attach: (files: File[]) => void; say: (text: string) => void }) {
  const files = useRef<HTMLInputElement>(null)
  return (
    <>
      <input
        hidden
        ref={files}
        type="file"
        multiple
        onChange={(e) => {
          const selected = Array.from(e.target.files ?? [])
          attach(selected)
          say(selected.map((f) => f.name).join(', '))
          e.target.value = ''
        }}
      />
      <span className="composer-tools">
        <Hint label="Choose local attachment">
          <Button
            variant="ghost"
            size="sm"
            shape="circle"
            className="attachment"
            aria-label="Choose local attachment"
            onClick={() => files.current?.click()}
          >
            <Plus size={16} />
          </Button>
        </Hint>
        <ModelPicker />
      </span>
    </>
  )
}
function demoMode(busy: boolean, stop: () => void) {
  return busy
    ? { placeholder: 'Queue a follow-up message...', stop, status: 'Generating' }
    : { placeholder: 'Send a message...', status: 'Idle' }
}

type ControlProps = {
  value: Size
  select: (v: Size) => void
  glow: boolean
  toggle: (v: boolean) => void
  reset: () => void
}
export function ComposerControls({ value, select, glow, toggle, reset }: ControlProps) {
  return (
    <PreviewControls>
      <Choice label="Size" options={['default', 'compact'] as const} value={value} change={select} />
      <Choice
        label="Glow"
        options={['on', 'off'] as const}
        value={glow ? 'on' : 'off'}
        change={(v) => toggle(v === 'on')}
      />
      <Hint label="Reset example">
        <Button variant="outline" size="sm" shape="square" aria-label="Reset example" onClick={reset}>
          <RotateCcw size={14} aria-hidden />
        </Button>
      </Hint>
    </PreviewControls>
  )
}
function placeholder(size: Size, message: string) {
  return size === 'compact' ? 'Message...' : message
}
