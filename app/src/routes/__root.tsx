import { createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/react-router'
import { Sun, Moon, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '../site.css'
import '../components/demo.css'
export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'AgentKit — Components for AI agents' },
    ],
    links: [{ rel: 'icon', href: '/mark.svg' }],
  }),
  component: Root,
})
function Root() {
  const [light, setLight] = useState(false)
  return (
    <html lang="en" data-light={light}>
      <head>
        <HeadContent />
      </head>
      <body>
        <header>
          <nav className="wrap">
            <Link to="/" className="brand">
              <img width="28" height="28" src="/mark.svg" alt="" />
              AgentKit
            </Link>
            <Link to="/" activeOptions={{ exact: true }}>
              Components
            </Link>
            <Link to="/docs/composer">Docs</Link>
            <div className="spacer" />
            <a className="registry" href="/r/registry.json">
              Registry <ArrowUpRight size={15} />
            </a>
            <button
              className="theme"
              aria-label={light ? 'Use dark theme' : 'Use light theme'}
              onClick={() => setLight(!light)}
            >
              {light ? <Moon /> : <Sun />}
            </button>
          </nav>
        </header>
        <Outlet />
        <footer className="wrap">
          <span>AgentKit</span>
          <span>
            Built by <a href="https://krafted.dev">Krafted</a>
          </span>
        </footer>
        <Scripts />
      </body>
    </html>
  )
}
