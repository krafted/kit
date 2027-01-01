import source from '@kit/core/theme.css?raw'
import { themeCommand, themeOverrides } from '../../lib/theme-examples'
import { InstallTabs } from '../Install'
import { Library, Title, Contents, Pagination } from './Navigation'
import { Code } from './Code'
import './theme-guide.css'

const colors = [
  'background',
  'card',
  'muted',
  'secondary',
  'muted-foreground',
  'foreground',
  'accent',
  'success',
  'warning',
  'destructive',
]

function Palette() {
  return (
    <div className="theme-palette" aria-hidden>
      {colors.map((name) => (
        <span key={name} style={{ backgroundColor: 'var(--' + name + ')' }} />
      ))}
    </div>
  )
}

export function ThemeGuide() {
  return (
    <main className="wrap docs">
      <Library />
      <article>
        <Title name="Theme" />
        <p className="lead">Customize every Kit component with one set of CSS variables.</p>
        <Palette />
        <InstallTabs command={themeCommand}>
          <p>
            Save the defaults as <code>components/theme.css</code>. Each component imports this file
            automatically.
          </p>
          <Code filename="theme.css" value={source} numbered />
        </InstallTabs>
        <p>
          Component installs already include <code>components/theme.css</code>. Use the standalone command to
          get just the theme.
        </p>
        <h2 id="customization">Customization</h2>
        <p>
          Set variables on <code>:root</code> for the whole app or on a container for one area. Keep your
          overrides in your own stylesheet. They take precedence over the defaults in the{' '}
          <code>kit.theme</code> cascade layer.
        </p>
        <Code filename="app.css" value={themeOverrides} />
        <p>
          Set <code>--glass-selected</code> to customize the selected segment and pressed toolbar actions on
          glass. Separators use <code>--divider</code> independently.
        </p>
        <p>
          Kit follows the inherited <code>color-scheme</code>. Use <code>light dark</code> for system
          preference, or set <code>light</code> or <code>dark</code> explicitly. Existing variables with the
          same names take precedence, so check their values when integrating with another theme.
        </p>
        <h2 id="reference">Reference</h2>
        <p>
          Switch the site theme to preview the colors. In <code>light-dark()</code>, the light value comes
          first. <code>--disabled</code> controls opacity.
        </p>
        <TokenList />
        <Pagination name="Theme" />
      </article>
      <Contents name="Theme" />
    </main>
  )
}

function TokenList() {
  const groups = source.matchAll(/\/\* ([^*]+) \*\/\s+((?:--[\w-]+:\s*[^;]+;\s*)+)/g)
  return Array.from(groups, ([, title, body]) => {
    const tokens = body.matchAll(/(--[\w-]+):\s*([^;]+);/g)
    return (
      <section key={title} className="theme-group">
        <h3>{title}</h3>
        <dl>
          {Array.from(tokens, ([, name, value]) => (
            <div key={name}>
              <dt>
                {/^(light-dark|#|color-mix)/.test(value) && (
                  <span aria-hidden style={{ backgroundColor: 'var(' + name + ')' }} />
                )}
                {name}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    )
  })
}
