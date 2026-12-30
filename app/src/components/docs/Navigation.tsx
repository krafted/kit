import { Link } from '@tanstack/react-router'
import { ArrowUpRight, ArrowLeft, ArrowRight, Copy, Menu, Check, Contrast, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'

const sections = ['Preview', 'Installation', 'Usage', 'Composition', 'API Reference', 'Accessibility']
const slug = (title: string) => title.toLowerCase().replaceAll(' ', '-')

export function Library() {
  return (
    <nav className="library" aria-label="Documentation">
      <strong>Sections</strong>
      <Link to="/">Overview</Link>
      <a href="#installation">Installation</a>
      <a href="/r/registry.json">
        Registry <ArrowUpRight size={14} />
      </a>
      <strong>Components</strong>
      <Link to="/docs/button">Button</Link>
      <Link to="/docs/composer">Composer</Link>
      <Link to="/docs/menu">Menu</Link>
    </nav>
  )
}

function currentSection() {
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)
    return sections.at(-1)!
  return (
    sections.findLast((title) => document.getElementById(slug(title))!.getBoundingClientRect().top <= 110) ??
    sections[0]
  )
}

export function Contents() {
  const [active, setActive] = useState(sections[0])
  useEffect(() => {
    const update = () => setActive(currentSection())
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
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

export function MobileContents({ name = 'Composer' }: { name?: string }) {
  const [query, search] = useState('')
  return (
    <>
      <button className="jump" popoverTarget="sections">
        <Menu size={18} />
        Menu
      </button>
      <button className="find" popoverTarget="sections">
        Search documentation...
      </button>
      <div popover="auto" id="sections">
        <input
          type="search"
          placeholder="Search documentation..."
          aria-label="Search documentation"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <nav aria-label="Page sections">
          <a href="/">Home</a>
          {['Button', 'Composer', 'Menu']
            .filter((title) => title !== name)
            .filter((title) => title.toLowerCase().includes(query.toLowerCase()))
            .map((title) => (
              <a key={title} href={'/docs/' + title.toLowerCase()}>
                {title}
              </a>
            ))}
          {sections
            .filter((title) => (name + ' ' + title).toLowerCase().includes(query.toLowerCase()))
            .map((title) => (
              <a
                href={'#' + slug(title)}
                key={title}
                onClick={(event) => {
                  event.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover()
                  search('')
                }}
              >
                {title === 'Preview' ? name : title}
              </a>
            ))}
        </nav>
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
  const [status, set] = useState('Copy Page')
  async function copy() {
    try {
      await navigator.clipboard.writeText(pageText())
      set('Copied')
    } catch {
      set('Copy failed')
    }
    setTimeout(() => set('Copy Page'), 2000)
  }
  return (
    <div className="page-title">
      <h1 id="preview">{name}</h1>
      <button onClick={copy}>
        {status === 'Copied' ? <Check size={14} /> : <Copy size={14} />}
        {status}
      </button>
      <Link to="/" aria-label="Back to components" title="Components">
        <ArrowLeft size={16} />
      </Link>
      <a href="#installation" aria-label="Next, installation" title="Installation">
        <ArrowRight size={16} />
      </a>
    </div>
  )
}

function pageText() {
  const article = document.querySelector('article')!
  const nodes = article.querySelectorAll<HTMLElement>('h1,h2,h3,p,li:not(.queue li),table,[data-source]')
  return Array.from(nodes, (node) => node.dataset.source ?? node.innerText).join('\n\n')
}
