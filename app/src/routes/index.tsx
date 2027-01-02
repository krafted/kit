import { FieldPreview } from '../components/docs/FieldGuide'
import { DialogPreview, AccordionPreview } from '../components/docs/PanelGuides'
import { HighlightPreview } from '../components/docs/HighlightGuide'
import { SliderPreview } from '../components/docs/SliderGuide'
import { TogglePreview } from '../components/docs/ToggleGuide'
import { LightboxPreview } from '../components/docs/LightboxGuide'
import { QueuePreview } from '../components/docs/QueueGuide'
import { ContextPreview } from '../components/docs/ContextGuide'
import { ShowControls } from '../components/docs/PreviewControls'
import { SegmentedPreview } from '../components/docs/SegmentedGuide'
import { KbdPreview } from '../components/docs/KbdGuide'
import { GlassPreview } from '../components/docs/GlassGuide'
import { QuestionnairePreview } from '../components/docs/QuestionnaireGuide'
import { ToolbarPreview } from '../components/docs/ToolbarGuide'
import { PopoverPreview } from '../components/docs/PopoverGuide'
import { TooltipPreview } from '../components/docs/TooltipGuide'
import { CommandPreview, BadgePreview } from '../components/docs/CommandGuide'
import './home.css'
import { CrossfadePreview } from '../components/docs/CrossfadeGuide'
import { ShimmerPreview } from '../components/docs/ShimmerGuide'
import { TablePreview } from '../components/docs/TableGuide'
import { TabsPreview } from '../components/docs/TabsGuide'
import { SelectionPreview } from '../components/docs/SelectionGuide'
import { TrailPreview } from '../components/docs/TrailGuide'
import { TruncatePreview } from '../components/docs/TruncateGuide'
import { utilityPages } from '../lib/docs-navigation'
import { Button } from '@kit/react/button'
import { MenuPreview } from '../components/docs/PrimitivePage'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, Boxes, Wrench } from 'lucide-react'
import { Demo } from '../components/Demo'
import { Install } from '../components/Install'
export const Route = createFileRoute('/')({ component: Home })
function Home() {
  return (
    <main className="wrap home">
      <Hero />
      <h2 id="components" className="section">
        <Boxes size={21} />
        Components <small>29</small>
      </h2>
      <ShowControls value={false}>
        <div className="grid">
          <ComposerCard />
          <CommandCard />
          <PrimitiveCards />
          <ExtraCards />
          <LightboxCard />
          <SelectionCard />
          <ShimmerCard />
          <TableCard />
          <SliderCard />
          <ToggleCard />
          <HighlightCard />
          <FieldCard />
          <PanelCards />
          <ToolbarCard />
          <PopoverCard />
          <TooltipCard />
          <TabsCard />
          <TrailCard />
        </div>
      </ShowControls>
      <h2 id="utils" className="section">
        <Wrench size={21} />
        Utils <small>{String(utilityPages.length).padStart(2, '0')}</small>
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
      <section className="panel buttons-card">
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
      <ContextCard />
      <BadgeCard />
      <KbdCard />
      <CrossfadeCard />
      <SegmentedCard />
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

function TableCard() {
  return (
    <section className="panel table-card">
      <div className="panelhead">
        <Link to="/docs/table">
          Table <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <TablePreview />
      </div>
    </section>
  )
}

function CrossfadeCard() {
  return (
    <section className="panel crossfade-card">
      <div className="panelhead">
        <Link to="/docs/crossfade">
          Crossfade <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <CrossfadePreview />
      </div>
    </section>
  )
}

function ExtraCards() {
  return (
    <>
      <section className="panel q-card">
        <div className="panelhead">
          <Link to="/docs/questionnaire">
            Questionnaire <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="primitive-demo">
          <QuestionnairePreview />
        </div>
      </section>
      <section className="panel q-card">
        <div className="panelhead">
          <Link to="/docs/queue">
            Queue <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="primitive-demo">
          <QueuePreview />
        </div>
      </section>
      <section className="panel glass-card">
        <div className="panelhead">
          <Link to="/docs/glass">
            Glass <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="primitive-demo">
          <GlassPreview />
        </div>
      </section>
    </>
  )
}
function ToolbarCard() {
  return (
    <section className="panel toolbar-card">
      <div className="panelhead">
        <Link to="/docs/toolbar">
          Toolbar <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <ToolbarPreview />
      </div>
    </section>
  )
}

function PopoverCard() {
  return (
    <section className="panel popover-card">
      <div className="panelhead">
        <Link to="/docs/popover">
          Popover <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <PopoverPreview />
      </div>
    </section>
  )
}

function TooltipCard() {
  return (
    <section className="panel tooltip-card">
      <div className="panelhead">
        <Link to="/docs/tooltip">
          Tooltip <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <TooltipPreview />
      </div>
    </section>
  )
}

function Hero() {
  return (
    <section className="hero">
      <div className="intro">
        <h1>
          UI components
          <br />
          for humans and agents.
        </h1>
        <p>
          Accessible, composable components for React, Vue, Solid, Lit, Svelte, and Remix. Install the source
          and make it yours.
        </p>
        <div className="hero-actions">
          <Link className="primary" to="/docs/composer">
            Get started <ArrowRight size={16} />
          </Link>
          <a href="#components">Explore components</a>
        </div>
      </div>
      <Install />
    </section>
  )
}
function CommandCard() {
  return (
    <section className="panel command-card">
      <div className="panelhead">
        <Link to="/docs/command">
          Command <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <CommandPreview />
      </div>
    </section>
  )
}
function BadgeCard() {
  return (
    <section className="panel badge-card">
      <div className="panelhead">
        <Link to="/docs/badge">
          Badge <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <BadgePreview />
      </div>
    </section>
  )
}
function KbdCard() {
  return (
    <section className="panel kbd-card">
      <div className="panelhead">
        <Link to="/docs/kbd">
          Kbd <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <KbdPreview />
      </div>
    </section>
  )
}
function SegmentedCard() {
  return (
    <section className="panel segmented-control-card">
      <div className="panelhead">
        <Link to="/docs/segmented-control">
          Segmented control <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <SegmentedPreview />
      </div>
    </section>
  )
}

function ContextCard() {
  return (
    <section className="panel context-card">
      <div className="panelhead">
        <Link to="/docs/context-menu">
          Context menu <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <ContextPreview />
      </div>
    </section>
  )
}

function ComposerCard() {
  return (
    <Demo>
      <Link to="/docs/composer">
        Composer <ArrowUpRight size={17} />
      </Link>
      <Link to="/docs/suggestion-menu">
        Suggestion menu <ArrowUpRight size={17} />
      </Link>
    </Demo>
  )
}

function SliderCard() {
  return (
    <section className="panel slider-card">
      <div className="panelhead">
        <Link to="/docs/slider">
          Slider <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <SliderPreview />
      </div>
    </section>
  )
}

function ToggleCard() {
  return (
    <section className="panel toggle-card">
      <div className="panelhead">
        <Link to="/docs/toggle">
          Toggle <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <TogglePreview />
      </div>
    </section>
  )
}

function HighlightCard() {
  return (
    <section className="panel highlight-card">
      <div className="panelhead">
        <Link to="/docs/highlight">
          Highlight <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <HighlightPreview />
      </div>
    </section>
  )
}

function LightboxCard() {
  return (
    <section className="panel">
      <div className="panelhead">
        <Link to="/docs/lightbox">
          Lightbox <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <LightboxPreview />
      </div>
    </section>
  )
}
function PanelCards() {
  return (
    <>
      {(['accordion', 'dialog'] as const).map((name) => (
        <section key={name} className="panel">
          <div className="panelhead">
            <Link to={`/docs/${name}` as const}>
              {name === 'dialog' ? 'Dialog' : 'Accordion'} <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="primitive-demo">{name === 'dialog' ? <DialogPreview /> : <AccordionPreview />}</div>
        </section>
      ))}
    </>
  )
}

function FieldCard() {
  return (
    <section className="panel field-card">
      <div className="panelhead">
        <Link to="/docs/field">
          Field <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="primitive-demo">
        <FieldPreview />
      </div>
    </section>
  )
}
