import { ShimmerPreview } from '../components/docs/ShimmerGuide'
import { TabsPreview } from '../components/docs/TabsGuide'
import { SelectionPreview } from '../components/docs/SelectionGuide'
import { TrailPreview } from '../components/docs/TrailGuide'
import { TruncatePreview } from '../components/docs/TruncateGuide'
import { utilityPages } from '../lib/docs-navigation'
import { Button } from '@kit/react/button'
import { MenuPreview } from '../components/docs/PrimitivePage'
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
        <h1>Kit</h1>
        <p>
          Accessible components for AI agents.
          <br />
          One design across React, Vue, Solid, Lit, and Svelte.
        </p>
        <Link className="primary" to="/docs/composer">
          Get started <ArrowRight size={16} />
        </Link>
      </section>
      <h2 id="components" className="section">
        <Boxes size={21} />
        Components <small>08</small>
      </h2>
      <div className="grid">
        <Demo>
          <Link to="/docs/composer">
            Composer <ArrowUpRight size={17} />
          </Link>
        </Demo>
        <Install />
        <PrimitiveCards />
        <SelectionCard />
        <ShimmerCard />
        <TabsCard />
        <TrailCard />
      </div>
      <h2 id="utils" className="section">
        <Boxes size={21} />
        Utils <small>02</small>
      </h2>
      <div className="utils-grid">
        {utilityPages.map((page) => (
          <Link key={page.href} to={page.href} className="panel">
            {page.title}
            <ArrowUpRight size={17} />
          </Link>
        ))}
      </div>
    </main>
  )
}
function PrimitiveCards() {
  return (
    <>
      <section className="panel">
        <div className="panelhead">
          <Link to="/docs/button">
            Button <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="primitive-demo samples">
          <Button href="/docs/button">Button</Button>
          <Button variant="secondary" shape="pill" href="/docs/button">
            Secondary
          </Button>
          <Button variant="outline" href="/docs/button">
            Outline
          </Button>
          <Button variant="ghost" href="/docs/button">
            Ghost
          </Button>
        </div>
      </section>
      <section className="panel">
        <div className="panelhead">
          <Link to="/docs/menu">
            Menu <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="primitive-demo">
          <MenuPreview />
        </div>
      </section>
      <section className="panel truncate-card">
        <div className="panelhead">
          <Link to="/docs/truncate">
            Truncate <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="primitive-demo">
          <TruncatePreview />
        </div>
      </section>
    </>
  )
}

function TrailCard() {
  return (
    <section className="panel trail-card">
      <div className="panelhead">
        <Link to="/docs/turn-trail">
          Turn trail <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <TrailPreview />
      </div>
    </section>
  )
}

function SelectionCard() {
  return (
    <section className="panel">
      <div className="panelhead">
        <Link to="/docs/selection-group">
          Selection group <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <SelectionPreview />
      </div>
    </section>
  )
}

function TabsCard() {
  return (
    <section className="panel">
      <div className="panelhead">
        <Link to="/docs/tabs">
          Tabs <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <TabsPreview />
      </div>
    </section>
  )
}

function ShimmerCard() {
  return (
    <section className="panel">
      <div className="panelhead">
        <Link to="/docs/shimmer">
          Shimmer <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <ShimmerPreview />
      </div>
    </section>
  )
}
