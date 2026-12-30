import { Button } from '@kit/react/button'
import { Hint } from '../Hint'
import { DocsSearch } from './DocsSearch'
import { useFeedback } from '../../lib/useFeedback'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, ArrowLeft, ArrowRight, Copy, Check, Sun, Moon, Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import {
  headings,
  neighbors,
  pages,
  componentPages,
  utilityPages,
  slug,
  sectionLinks,
  mainLinks,
} from '../../lib/docs-navigation'
import { FrameworkPicker } from './FrameworkPicker'
import { connectSidebar } from '../../lib/sidebar'
import './navigation.css'

export function Library() {
  return (
    <nav className="library" aria-label="Documentation">
      <FrameworkPicker />
      <div className="library-links" ref={connectSidebar} data-scroll-mode="buttons">
        <strong>Sections</strong>
        <Link to="/">Introduction</Link>
        <Link to="/" hash="components">
          Components
        </Link>
        <a href="#installation">Installation</a>
        <Link to="/docs/theme">Theme</Link>
        <a href="/r/registry.json">
          Registry <ArrowUpRight size={14} />
        </a>
        <strong>Components</strong>
        {componentPages.slice(1).map((page) => (
          <Link key={page.href} {...destination(page)}>
            {page.title}
          </Link>
        ))}
        <strong>Utils</strong>
        {utilityPages.map((page) => (
          <Link key={page.href} to={page.href}>
            {page.title}
          </Link>
        ))}
      </div>
    </nav>
  )
}

function reachedHeading(title: string) {
  const heading = document.getElementById(slug(title))
  return heading && heading.getBoundingClientRect().top <= 110
}

function atPageEnd() {
  return (
    window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
  )
}

function currentSection(sections: string[]) {
  if (atPageEnd()) return sections.at(-1)!
  return sections.findLast(reachedHeading) ?? sections[0]
}

export function Contents({ name = 'Composer' }: { name?: string }) {
  const sections = useMemo(() => headings(name).slice(1), [name])
  const [active, setActive] = useState(sections[0])
  useEffect(() => {
    const update = () => setActive(currentSection(sections))
    const resize = new ResizeObserver(update)
    resize.observe(document.querySelector('.docs article') ?? document.body)
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      resize.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [sections])
  return (
    <nav aria-label="On this page" className="contents">
      <strong>On this page</strong>
      <div className="library-links" ref={connectSidebar} data-scroll-mode="buttons">
        {sections.map((title) => (
          <a href={'#' + slug(title)} key={title} aria-current={title === active ? 'location' : undefined}>
            {title}
          </a>
        ))}
      </div>
    </nav>
  )
}

function NavigationGroup({
  title,
  links,
  name,
}: {
  title: string
  links: readonly { title: string; href: string }[]
  name?: string
}) {
  const matches = links
  if (!matches.length) return null
  return (
    <nav aria-label={title}>
      <strong>{title}</strong>
      {matches.map((link) => (
        <a
          key={link.href}
          href={link.href}
          aria-current={name === link.title ? 'page' : undefined}
          onClick={(event) => event.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover()}
        >
          <ArrowRight size={16} /> {link.title}
        </a>
      ))}
    </nav>
  )
}

function headingLinks(name: string) {
  return headings(name).map((title) => ({
    title: title === 'Preview' ? name : title,
    href: '#' + slug(title),
  }))
}
export function MobileContents({ name }: { name?: string }) {
  return (
    <>
      <div className="menu-trigger">
        <Button variant="ghost" className="jump" aria-label="Menu" popoverTarget="sections">
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M2 4h14" />
            <path d="M2 9h14" />
            <path d="M2 14h14" />
          </svg>
          <span>Menu</span>
        </Button>
      </div>
      <div popover="auto" id="sections" key={name}>
        <FrameworkPicker />
        <div className="destinations">
          <NavigationGroup title="Menu" links={mainLinks} />
          <NavigationGroup title="Sections" links={sectionLinks} />
          <NavigationGroup title="Components" links={componentPages.slice(1)} name={name} />
          <NavigationGroup title="Utils" links={utilityPages} name={name} />
          {name && <NavigationGroup title="On this page" links={headingLinks(name)} />}
        </div>
      </div>
    </>
  )
}
export function SiteHeader({ toggle, light, name }: { toggle: () => void; light: boolean; name?: string }) {
  const themeLabel = light ? 'Use dark theme' : 'Use light theme'
  return (
    <nav className="docbar" aria-label="Main">
      <Link to="/" className="brand" aria-label="Kit home">
        <img src="/mark.svg" width="18" height="17" alt="" />
        Kit
      </Link>
      <Link to="/docs/composer">Docs</Link>
      <Link to="/" hash="components">
        Components
      </Link>
      <MobileContents name={name} />
      <a className="catalog" href="/r/registry.json">
        Registry
      </a>
      <div className="header-tools">
        <DocsSearch name={name} />
        <Hint label={themeLabel}>
          <Button variant="ghost" shape="square" className="mode" aria-label={themeLabel} onClick={toggle}>
            <Moon size={17} aria-hidden />
            <Sun size={17} aria-hidden />
          </Button>
        </Hint>
        <a className="add" href="#installation">
          <Plus size={14} />
          Add
        </a>
      </div>
    </nav>
  )
}
export function Title({ name = 'Composer' }: { name?: string }) {
  const { state, run } = useFeedback()
  const status = { idle: 'Copy page', pending: 'Copying…', success: 'Copied', error: 'Copy failed' }[state]
  const copy = () => run(() => navigator.clipboard.writeText(pageText()))
  return (
    <div className="page-title">
      <h1 id="preview">{name}</h1>
      <button onClick={copy}>
        {status === 'Copied' ? <Check size={14} /> : <Copy size={14} />}
        {status}
      </button>
      <PageLinks name={name} />
    </div>
  )
}

function destination(page: (typeof pages)[number]) {
  return page.href === '/#components' ? { to: '/' as const, hash: 'components' } : { to: page.href }
}

function PageLinks({ name, labels }: { name: string; labels?: boolean }) {
  const { previous, next } = neighbors(name)
  return (
    <>
      {previous && (
        <Hint label={previous.title}>
          <Link {...destination(previous)} aria-label={'Previous, ' + previous.title}>
            <ArrowLeft size={16} />
            {pageLabel(labels, previous.title)}
          </Link>
        </Hint>
      )}
      {next && (
        <Hint label={next.title}>
          <Link {...destination(next)} aria-label={'Next, ' + next.title}>
            {pageLabel(labels, next.title)}
            <ArrowRight size={16} />
          </Link>
        </Hint>
      )}
    </>
  )
}

function pageLabel(visible: boolean | undefined, title: string) {
  return visible ? title : null
}

export function Pagination({ name = 'Composer' }: { name?: string }) {
  return (
    <nav className="pagination" aria-label="Adjacent pages">
      <PageLinks name={name} labels />
    </nav>
  )
}

function pageText() {
  const article = document.querySelector('article')!
  const nodes = article.querySelectorAll<HTMLElement>('h1,h2,h3,p,li:not(.queue li),table,[data-source]')
  return Array.from(nodes, (node) => node.dataset.source ?? node.innerText).join('\n\n')
}
