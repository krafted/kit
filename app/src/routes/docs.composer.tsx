import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Demo, type Variant } from '../components/Demo'
import { Install } from '../components/Install'
export const Route = createFileRoute('/docs/composer')({
  component: Docs,
  head: () => ({ meta: [{ title: 'Composer — AgentKit' }] }),
})
function Docs() {
  const [variant, setVariant] = useState<Variant>('default')
  const [color, setColor] = useState('#629fff')
  return (
    <main className="wrap docs">
      <aside>
        <Link to="/">Components</Link>
        <Link to="/docs/composer">Composer</Link>
      </aside>
      <article>
        <h1>Composer</h1>
        <p>
          A message field with a toolbar, a send or stop action, and an optional panel for queued messages.
        </p>
        <Demo docs glowColor={color} variant={variant} onVariant={setVariant} />
        <div className="swatch">
          <label>
            Glow color <input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
            <code>{color}</code>
          </label>
          <button onClick={() => setColor('#629fff')}>Reset color</button>
        </div>
        <p>
          This local demo starts mid-generation. Type a follow-up and press Enter to queue it. Steer uses a
          queued item immediately. Stop returns to send mode. No files or messages leave the browser.
        </p>
        <h2>Installation</h2>
        <Install docs glowColor={color} variant={variant} />
        <Guidance />
      </article>
    </main>
  )
}

function Guidance() {
  return (
    <>
      <h2>Compact mode</h2>
      <p>
        Set <code>variant="compact"</code> on <code>Composer.Root</code> to start with a single row. As you
        type, the field moves above the toolbar and grows to eight lines before scrolling. Clear the text to
        collapse it. Align the form to the bottom of its parent to keep the toolbar anchored.
      </p>
      <h2>Accessibility</h2>
      <p>
        Give the field and action descriptive accessible names using aria-label or the Lit label options. Use
        aria-describedby for help text. Label toolbar buttons and set their type to button. Announce queue
        changes in a status region.
      </p>
      <p>
        Shift + Enter inserts a line break. IME composition is preserved. Tab moves between controls. Prevent
        the default form submission in your handler.
      </p>
      <h2>Styling</h2>
      <p>
        Set <code>glowColor</code> on <code>Composer.Root</code> or override <code>--ak-glow</code> in CSS.
        During a turn the glow travels around both sides of the textbox border once every four seconds.
        Reduced motion keeps the active outline still. The default 24px inner radius matches the action radius
        plus its inset.
      </p>
    </>
  )
}
