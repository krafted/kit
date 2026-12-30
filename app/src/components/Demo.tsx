import { Composer } from '@agentkit/react/composer'
import { ChevronDown, Plus, RotateCcw, Bot, ArrowUpRight } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useRef } from 'react'
import { useDemo } from '../lib/useDemo'
import { Queue } from './Queue'
export function Demo({ docs, glowColor }: { docs?: boolean; glowColor?: string }) {
  const d = useDemo()
  const mode = demoMode(d.busy, d.stop)
  return (
    <section className="panel example" aria-label="Interactive Composer">
      <div className="panelhead">
        <DemoTitle docs={docs} />
        <button title="Reset example" aria-label="Reset example" onClick={d.reset}>
          <RotateCcw size={16} />
        </button>
      </div>
      <div className="stage">
        <Composer.Root
          glowColor={glowColor}
          onStop={mode.stop}
          onSubmit={(e) => {
            e.preventDefault()
            d.send()
          }}
        >
          <Composer.Addon>{d.queue.entries.length ? <Queue {...d.queue} /> : null}</Composer.Addon>
          <Composer.Box>
            <Composer.Input
              ref={d.field}
              value={d.draft}
              onChange={(e) => d.write(e.target.value)}
              placeholder={mode.placeholder}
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
      <label className="model">
        <Bot size={15} />
        <select aria-label="Model" defaultValue="5.6 Sol High">
          <option>5.6 Sol High</option>
          <option>5.6 Sol Fast</option>
          <option>5.5 Mini</option>
        </select>
        <ChevronDown size={12} />
      </label>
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
