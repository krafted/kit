import { PreviewControls, Choice } from './docs/PreviewControls'
import { Button } from '@kit/react/button'
import { Composer } from '@kit/react/composer'
import { ModelPicker } from './model-picker/ModelPicker'
import { Plus, RotateCcw } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { useDemo } from '../lib/useDemo'
import { Queue } from './Queue'
export type Variant = 'default' | 'compact'
type Props = {
  children: ReactNode
  onReset?: () => void
  glow?: boolean
  variant?: Variant
  onVariant?: (variant: Variant) => void
}
export function Demo({ children, onReset, glow, variant, onVariant }: Props) {
  const [local, change] = useState<Variant>('default')
  const selected = variant ?? local
  const d = useDemo()
  const [active, setLight] = useState(glow ?? true)
  function select(value: Variant) {
    if (onVariant) onVariant(value)
    else change(value)
  }
  function reset() {
    d.reset()
    change('default')
    onReset?.()
    setLight(glow ?? true)
  }
  return (
    <section className="panel example" aria-label="Interactive Composer">
      <div className="panelhead">{children}</div>
      <Stage d={d} selected={selected} glow={active} />
      <ComposerControls value={selected} select={select} glow={active} toggle={setLight} reset={reset} />
    </section>
  )
}
export function Stage({
  d,
  selected,
  glow,
}: {
  d: ReturnType<typeof useDemo>
  selected: Variant
  glow?: boolean
}) {
  const mode = demoMode(d.busy, d.stop)
  return (
    <div className="stage">
      <Composer.Root
        variant={selected}
        glow={glow}
        onStop={mode.stop}
        onSubmit={(e) => {
          e.preventDefault()
          d.send()
        }}
      >
        <Composer.Addon>
          <Queue {...d.queue} />
        </Composer.Addon>
        <Composer.Box>
          <Composer.Input
            ref={d.field}
            value={d.draft}
            onChange={(e) => d.write(e.target.value)}
            placeholder={placeholder(selected, mode.placeholder)}
          />
          <Composer.Toolbar>
            <Tools say={d.say} />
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
function Tools({ say }: { say: (text: string) => void }) {
  const files = useRef<HTMLInputElement>(null)
  return (
    <>
      <input hidden ref={files} type="file" onChange={(e) => say(e.target.value.split('\\').pop() ?? '')} />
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
      <ModelPicker />
    </>
  )
}
function demoMode(busy: boolean, stop: () => void) {
  return busy
    ? { placeholder: 'Queue a follow-up message...', stop, status: 'Generating' }
    : { placeholder: 'Send a message...', status: 'Idle' }
}

type ControlProps = {
  value: Variant
  select: (v: Variant) => void
  glow: boolean
  toggle: (v: boolean) => void
  reset: () => void
}
export function ComposerControls({ value, select, glow, toggle, reset }: ControlProps) {
  return (
    <PreviewControls>
      <Choice label="Variant" options={['default', 'compact'] as const} value={value} change={select} />
      <Choice
        label="Glow"
        options={['on', 'off'] as const}
        value={glow ? 'on' : 'off'}
        change={(v) => toggle(v === 'on')}
      />
      <Button
        variant="outline"
        size="sm"
        shape="square"
        title="Reset example"
        aria-label="Reset example"
        onClick={reset}
      >
        <RotateCcw size={14} aria-hidden />
      </Button>
    </PreviewControls>
  )
}
function placeholder(variant: Variant, message: string) {
  return variant === 'compact' ? 'Message...' : message
}
