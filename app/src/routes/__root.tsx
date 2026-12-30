import { createRootRoute, HeadContent, Link, Outlet, Scripts, useLocation } from '@tanstack/react-router'
import { Sun, Moon, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '../site.css'
import '../components/demo.css'
import '../components/docs/docs.css'
import { FileSprite } from '../components/docs/FileIcon'
import { DocsHeader } from '../components/docs/Navigation'
export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Kit — Components for AI agents' },
    ],
    links: [{ rel: 'icon', href: '/mark.svg' }],
  }),
  component: Root,
})
function Root() {
  const name = useLocation({ select: (location) => location.pathname.split('/')[2] })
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
            <DocsHeader
              name={name.charAt(0).toUpperCase() + name.slice(1)}
              toggle={() => setLight(!light)}
              light={light}
            />
          ) : (
            <HomeHeader light={light} toggle={() => setLight(!light)} />
          )}
        </header>
        <Outlet />
        <footer className="wrap">
          <span>Kit</span>
          <span>
            Built by <a href="https://krafted.dev">Krafted</a>
          </span>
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
        <img width="28" height="28" src="/mark.svg" alt="" />
        Kit
      </Link>
      <Link to="/" activeOptions={{ exact: true }}>
        Components
      </Link>
      <Link to="/docs/composer">Docs</Link>
      <div className="spacer" />

      <a className="registry" href="/r/registry.json">
        Registry <ArrowUpRight size={15} />
      </a>
      <button className="theme" aria-label={light ? 'Use dark theme' : 'Use light theme'} onClick={toggle}>
        {light ? <Moon /> : <Sun />}
      </button>
    </nav>
  )
}
