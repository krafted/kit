import { useFeedback } from '../../lib/useFeedback'
import { Link } from '@tanstack/react-router'
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Copy,
  Menu,
  X,
  Check,
  Search,
  CornerDownLeft,
  Contrast,
  Plus,
} from 'lucide-react'
import { useEffect, useState, type KeyboardEvent } from 'react'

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
import './navigation.css'

export function Library() {
  return (
    <nav className="library" aria-label="Documentation">
      <FrameworkPicker />
      <strong>Sections</strong>
      <Link to="/">Introduction</Link>
      <Link to="/" hash="components">
        Components
      </Link>
      <a href="#installation">Installation</a>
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
    </nav>
  )
}

function currentSection(sections: string[]) {
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)
    return sections.at(-1)!
  return (
    sections.findLast((title) => document.getElementById(slug(title))!.getBoundingClientRect().top <= 110) ??
    sections[0]
  )
}

export function Contents({ name = 'Composer' }: { name?: string }) {
  const sections = headings(name)
  const [active, setActive] = useState(sections[0])
  useEffect(() => {
    const update = () => setActive(currentSection(sections))
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [sections])
  return (
    <nav aria-label="On This Page" className="contents">
      <strong>On This Page</strong>
      {sections.slice(1).map((title) => (
        <a href={'#' + slug(title)} key={title} aria-current={title === active ? 'location' : undefined}>
          {title}
        </a>
      ))}
    </nav>
  )
}

function NavigationGroup({
  title,
  links,
  query,
  name,
}: {
  title: string
  links: readonly { title: string; href: string }[]
  query: string
  name?: string
}) {
  const matches = links.filter((link) => link.title.toLowerCase().includes(query.trim().toLowerCase()))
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

function selectFirst(index: number, links: HTMLAnchorElement[]) {
  if (index === -1) links[0]?.click()
}
function startingIndex(index: number, step: number) {
  return index < 0 && step < 0 ? 0 : index
}
function searchKeys(event: KeyboardEvent<HTMLDivElement>) {
  const links = [...event.currentTarget.querySelectorAll('a')]
  const index = links.indexOf(document.activeElement as HTMLAnchorElement)
  if (event.key === 'Enter') return selectFirst(index, links)
  const step = { ArrowUp: -1, ArrowDown: 1 }[event.key]
  if (step) moveFocus(event, links, index, step)
}
function moveFocus(
  event: KeyboardEvent<HTMLDivElement>,
  links: HTMLAnchorElement[],
  index: number,
  step: number,
) {
  event.preventDefault()
  const start = startingIndex(index, step)
  links.at((start + step) % links.length)?.focus()
}

function headingLinks(name: string) {
  return headings(name).map((title) => ({
    title: title === 'Preview' ? name : title,
    href: '#' + slug(title),
  }))
}
export function MobileContents({ name = 'Composer' }: { name?: string }) {
  const [query, search] = useState('')
  return (
    <>
      <button className="jump" popoverTarget="sections">
        <Menu size={18} />
        <X size={18} /> Menu
      </button>
      <button className="find" popoverTarget="sections">
        Search documentation...
      </button>
      <div
        popover="auto"
        id="sections"
        key={name}
        onKeyDown={(event) => {
          if (!(event.target as Element).closest('.framework-picker')) searchKeys(event)
        }}
        onToggle={(event) => {
          if (event.newState === 'open') event.currentTarget.querySelector('input')?.focus()
          else search('')
        }}
      >
        <label>
          <Search size={16} />
          <input
            type="search"
            placeholder="Search documentation..."
            aria-label="Search documentation"
            value={query}
            onChange={(event) => search(event.target.value)}
          />
        </label>
        <FrameworkPicker />
        <div className="destinations">
          <NavigationGroup title="Menu" links={mainLinks} query={query} />
          <NavigationGroup title="Sections" links={sectionLinks} query={query} />
          <NavigationGroup title="Components" links={componentPages.slice(1)} name={name} query={query} />
          <NavigationGroup title="Utils" links={utilityPages} name={name} query={query} />
          <NavigationGroup title="On This Page" links={headingLinks(name)} query={query} />
          <p role="status">No results found.</p>
        </div>
        <small>
          <CornerDownLeft size={14} /> Go to Page
        </small>
      </div>
    </>
  )
}
export function DocsHeader({ toggle, light, name }: { toggle: () => void; light: boolean; name: string }) {
  return (
    <nav className="docbar" aria-label="Main">
      <Link to="/">Home</Link>
      <Link to="/docs/composer">Docs</Link>
      <Link to="/" hash="components">
        Components
      </Link>
      <MobileContents name={name} />
      <a className="catalog" href="/r/registry.json">
        <img src="/mark.svg" width="16" alt="" />
        Registry
      </a>
      <button className="mode" aria-label={light ? 'Use dark theme' : 'Use light theme'} onClick={toggle}>
        <Contrast size={17} />
      </button>
      <a className="add" href="#installation">
        <Plus size={14} />
        Add
      </a>
    </nav>
  )
}
export function Title({ name = 'Composer' }: { name?: string }) {
  const { state, run } = useFeedback()
  const status = { idle: 'Copy Page', pending: 'Copying…', success: 'Copied', error: 'Copy failed' }[state]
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
        <Link {...destination(previous)} aria-label={'Previous, ' + previous.title} title={previous.title}>
          <ArrowLeft size={16} />
          {pageLabel(labels, previous.title)}
        </Link>
      )}
      {next && (
        <Link {...destination(next)} aria-label={'Next, ' + next.title} title={next.title}>
          {pageLabel(labels, next.title)}
          <ArrowRight size={16} />
        </Link>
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
