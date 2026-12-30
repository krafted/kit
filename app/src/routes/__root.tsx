import { DocsSearch } from '../components/docs/DocsSearch'
import { createRootRoute, HeadContent, Link, Outlet, Scripts, useLocation } from '@tanstack/react-router'
import { Sun, Moon, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import '../fonts.css'
import '../site.css'
import '../components/demo.css'
import '../components/docs/docs.css'
import { FileSprite } from '../components/docs/FileIcon'
import { pages } from '../lib/docs-navigation'
import { DocsHeader } from '../components/docs/Navigation'
export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Kit — UI components for humans and agents' },
      {
        name: 'description',
        content:
          'Accessible UI components for humans and agents. Install the source for React, Vue, Solid, Lit, Svelte, or Remix.',
      },
      { property: 'og:site_name', content: 'Kit by Krafted' },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: 'Kit — UI components for humans and agents' },
      {
        property: 'og:description',
        content: 'Accessible, composable components for React, Vue, Solid, Lit, Svelte, and Remix.',
      },
      { property: 'og:image', content: 'https://kit.krafted.dev/kit-social.png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'Kit by Krafted. UI components for humans and agents.' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'Kit — UI components for humans and agents' },
      {
        name: 'twitter:description',
        content: 'Accessible, composable components for React, Vue, Solid, Lit, Svelte, and Remix.',
      },
      { name: 'twitter:image', content: 'https://kit.krafted.dev/kit-social.png' },
      { name: 'twitter:image:alt', content: 'Kit by Krafted. UI components for humans and agents.' },
    ],
    links: [{ rel: 'icon', href: '/mark.svg' }],
  }),
  component: Root,
})
function Root() {
  const name = useLocation({
    select: (location) => pages.find((page) => page.href === location.pathname)?.title,
  })
  const [light, setLight] = useState(false)
  return (
    <html lang="en" data-light={light}>
      <head>
        <HeadContent />
      </head>
      <body>
        <FileSprite />
        <header>
          {name ? (
            <DocsHeader name={name} toggle={() => setLight(!light)} light={light} />
          ) : (
            <HomeHeader light={light} toggle={() => setLight(!light)} />
          )}
        </header>
        <Outlet />
        <footer className="wrap">
          <div>
            <span>Kit</span>
            <span>
              Built by <a href="https://krafted.dev">Krafted</a>
            </span>
          </div>
        </footer>
        <Scripts />
      </body>
    </html>
  )
}
function HomeHeader({ light, toggle }: { light: boolean; toggle: () => void }) {
  return (
    <nav aria-label="Main" className="wrap topnav">
      <Link to="/" className="brand">
        <img width="18" height="17" src="/mark.svg" alt="" />
        Kit
      </Link>
      <Link to="/docs/composer">Docs</Link>
      <a href="#components">Components</a>
      <div className="spacer" />
      <DocsSearch />

      <a className="registry" href="/r/registry.json">
        Registry <ArrowUpRight size={15} />
      </a>
      <button className="theme" aria-label={light ? 'Use dark theme' : 'Use light theme'} onClick={toggle}>
        {light ? <Moon /> : <Sun />}
      </button>
    </nav>
  )
}
