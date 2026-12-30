import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, Boxes } from 'lucide-react'
import { Demo } from '../components/Demo'
import { Install } from '../components/Install'
export const Route = createFileRoute('/')({ component: Home })
function Home() {
  return (
    <main className="wrap">
      <section className="hero">
        <div className="eyebrow">
          <span />
          UI COMPONENT LIBRARY
        </div>
        <h1>AgentKit</h1>
        <p>
          Accessible components for AI agents.
          <br />
          One design across React, Vue, Solid, and Lit.
        </p>
        <Link className="primary" to="/docs/composer">
          Get started <ArrowRight size={16} />
        </Link>
      </section>
      <h2 id="components" className="section">
        <Boxes size={21} />
        Components <small>01</small>
      </h2>
      <div className="grid">
        <Demo>
          <Link to="/docs/composer">
            Composer <ArrowUpRight size={17} />
          </Link>
        </Demo>
        <Install />
      </div>
    </main>
  )
}
