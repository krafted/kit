import { Composer } from '@agentkit/react/composer'
import { ModelPicker } from './model-picker/ModelPicker'
import { Plus, RotateCcw, ArrowUpRight } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { useDemo } from '../lib/useDemo'
import { Queue } from './Queue'
export type Variant = 'default' | 'compact'
type Props = { docs?: boolean; glowColor?: string; variant?: Variant; onVariant?: (variant: Variant) => void }
export function Demo({ docs, glowColor, variant, onVariant }: Props) {
  const [local, change] = useState<Variant>('default')
  const selected = variant ?? local
  const d = useDemo()
  const mode = demoMode(d.busy, d.stop)
  return (
    <section className="panel example" aria-label="Interactive Composer">
      <div className="panelhead">
        <DemoTitle docs={docs} />
        <VariantPicker value={selected} select={onVariant ?? change} reset={d.reset} />
      </div>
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
    </section>
  )
}
function Tools({ say }: { say: (text: string) => void }) {
  const files = useRef<HTMLInputElement>(null)
  return (
    <>
      <input hidden ref={files} type="file" onChange={(e) => say(e.target.value.split('\\').pop() ?? '')} />
      <button type="button" aria-label="Choose local attachment" onClick={() => files.current?.click()}>
        <Plus size={16} />
      </button>
      <ModelPicker />
    </>
  )
}
function demoMode(busy: boolean, stop: () => void) {
  return busy
    ? { placeholder: 'Queue a follow-up message...', stop, status: 'Generating' }
    : { placeholder: 'Send a message...', status: 'Idle' }
}

function DemoTitle({ docs }: { docs?: boolean }) {
  return docs ? (
    <strong>Preview</strong>
  ) : (
    <Link to="/docs/composer">
      Composer <ArrowUpRight size={17} />
    </Link>
  )
}

function VariantPicker({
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
