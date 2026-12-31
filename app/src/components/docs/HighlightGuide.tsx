import { useSetting } from './DemoSource'
import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Link } from '@tanstack/react-router'
import { Highlight } from '@kit/react/highlight'
import { Search } from 'lucide-react'
import { useState } from 'react'
import './highlight-example.css'

export function HighlightPreview() {
  const [query, set] = useState('prj')
  useSetting('Query', query)
  return (
    <div className="highlight-example">
      <label>
        <Search size={15} aria-hidden />
        <input
          type="search"
          aria-label="Highlight characters"
          value={query}
          onChange={(e) => set(e.target.value)}
          placeholder="Search…"
        />
      </label>
      <Example>
        <Highlight text="Project notes" query={query} />
      </Example>
    </div>
  )
}
export function HighlightGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Pass a string as <code>text</code> and the search term as <code>query</code>. Try “prj” to highlight
        letters across a word. Empty queries and missed matches leave the text intact.
      </p>
      <ApiReference component="highlight" />
      <p>
        For lists, see <Link to="/docs/filter-and-sort">Filter and sort</Link>. You can also import{' '}
        <code>filterAndSort</code> from the same module. Call <code>filterAndSort(items, query)</code> with
        items that have a string <code>label</code>. Each ranked result includes the original{' '}
        <code>item</code> and its <code>parts</code>. Pass those parts directly to Highlight to skip a second
        search.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Matches use native <code>mark</code> elements. The complete label stays readable and copyable.
      </p>
    </>
  )
}
