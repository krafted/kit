import { Link } from '@tanstack/react-router'
import { ArrowUpRight, ChevronDown, List } from 'lucide-react'
import { useEffect, useState } from 'react'

const sections = ['Preview', 'Installation', 'Usage', 'Composition', 'API Reference', 'Accessibility']
const slug = (title: string) => title.toLowerCase().replaceAll(' ', '-')

export function Library() {
  return (
    <nav className="library" aria-label="Documentation">
      <strong>Getting Started</strong>
      <Link to="/">Overview</Link>
      <a href="#installation">Installation</a>
      <a href="/r/registry.json">
        Registry <ArrowUpRight size={14} />
      </a>
      <strong>Components</strong>
      <Link to="/docs/composer">Composer</Link>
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
    <nav aria-label="On this page" className="contents">
      <strong>On this page</strong>
      {sections.map((title) => (
        <a href={'#' + slug(title)} key={title} aria-current={title === active ? 'location' : undefined}>
          {title}
        </a>
      ))}
    </nav>
  )
}

export function MobileContents() {
  return (
    <>
      <button className="jump" popoverTarget="sections">
        {' '}
        <List size={16} />
        On this page <ChevronDown size={14} />
      </button>
      <div popover="auto" id="sections">
        <nav aria-label="Page sections">
          {sections.map((title) => (
            <a
              href={'#' + slug(title)}
              key={title}
              onClick={(event) => event.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover()}
            >
              {title}
            </a>
          ))}
        </nav>
      </div>
    </>
  )
}
