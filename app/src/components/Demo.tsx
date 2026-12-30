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
  glowColor?: string
  variant?: Variant
  onVariant?: (variant: Variant) => void
}
export function Demo({ children, onReset, glowColor, variant, onVariant }: Props) {
  const [local, change] = useState<Variant>('default')
  const selected = variant ?? local
  const d = useDemo()
  return (
    <section className="panel example" aria-label="Interactive Composer">
      <div className="panelhead">
        {children}
        <VariantPicker
          value={selected}
          select={onVariant ?? change}
          reset={() => {
            d.reset()
            onReset?.()
          }}
        />
      </div>
      <Stage d={d} selected={selected} glowColor={glowColor} />
    </section>
  )
}
export function Stage({
  d,
  selected,
  glowColor,
}: {
  d: ReturnType<typeof useDemo>
  selected: Variant
  glowColor?: string
}) {
  const mode = demoMode(d.busy, d.stop)
  return (
    <div className="stage">
      <Composer.Root
        variant={selected}
        glowColor={glowColor}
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

export function VariantPicker({
  value,
  select,
  reset,
}: {
  value: Variant
  select: (v: Variant) => void
  reset: () => void
}) {
  return (
    <div className="demo-settings">
      <div className="variant" role="group" aria-label="Composer variant">
        <button aria-pressed={value === 'default'} onClick={() => select('default')}>
          Default
        </button>
        <button aria-pressed={value === 'compact'} onClick={() => select('compact')}>
          Compact
        </button>
      </div>
      <button title="Reset example" aria-label="Reset example" onClick={reset}>
        <RotateCcw size={16} />
      </button>
    </div>
  )
}
function placeholder(variant: Variant, message: string) {
  return variant === 'compact' ? 'Message...' : message
}
