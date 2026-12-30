import { createFileRoute, Link } from '@tanstack/react-router'
import { Demo } from '../components/Demo'
import { Install } from '../components/Install'
export const Route = createFileRoute('/docs/composer')({
  component: Docs,
  head: () => ({ meta: [{ title: 'Composer — AgentKit' }] }),
})
function Docs() {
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
        <Demo docs />
        <p>
          This local demo starts mid-generation. Type a follow-up and press Enter to queue it. Steer uses a
          queued item immediately. Stop returns to send mode. No files or messages leave the browser.
        </p>
        <h2>Installation</h2>
        <Install docs />
        <h2>Accessibility</h2>
        <p>
          Give the field and action descriptive accessible names using aria-label or the Lit label options.
          Use aria-describedby for help text. Label toolbar buttons and set their type to button. Announce
          queue changes in a status region.
        </p>
        <p>
          Shift + Enter inserts a line break. IME composition is preserved. Tab moves between controls.
          Prevent the default form submission in your handler.
        </p>
        <h2>Styling</h2>
        <p>
          Change <code>--ak-glow</code> on the form to customize the light on both sides of the lower edge.
          The default 24px inner radius matches the action radius plus its inset.
        </p>
      </article>
    </main>
  )
}
