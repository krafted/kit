import { Composer } from '@agentkit/react/composer'
import { ChevronDown, Plus, RotateCcw, Bot, ArrowUpRight } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useRef } from 'react'
import { useDemo } from '../lib/useDemo'
import { Queue } from './Queue'
export function Demo({ docs }: { docs?: boolean }) {
  const d = useDemo()
  const mode = demoMode(d.busy, d.stop)
  return (
    <section className="panel example" aria-label="Interactive Composer">
      <div className="panelhead">
        {docs ? (
          <strong>Preview</strong>
        ) : (
          <Link to="/docs/composer">
            Composer <ArrowUpRight size={17} />
          </Link>
        )}
        <button title="Reset example" aria-label="Reset example" onClick={d.reset}>
          <RotateCcw size={16} />
        </button>
      </div>
      <div className="stage">
        <Composer
          addon={d.queue.entries.length ? <Queue {...d.queue} /> : null}
          input={{
            ref: d.field,
            value: d.draft,
            onChange: (e) => d.write(e.target.value),
            placeholder: mode.placeholder,
          }}
          onStop={mode.stop}
          onSubmit={(e) => {
            e.preventDefault()
            d.send()
          }}
        >
          <Tools say={d.say} />
          <span className="meter" role="img" aria-label={mode.status} />
        </Composer>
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
