import { filterAndSort } from '@kit/core/filter-and-sort'
import { Highlight } from '@kit/react/highlight'
import { Link } from '@tanstack/react-router'
import { SearchField } from './SearchField'
import { useState } from 'react'

const items = ['Project notes', 'New project', 'Archive', 'Project settings'].map((label) => ({ label }))
export function FilterPreview() {
  const [query, set] = useState('prj')
  const rows = filterAndSort(items, query)
  return (
    <div className="primitive-demo">
      <div className="highlight-example filter-example">
        <SearchField label="Filter projects" placeholder="Filter projects…" value={query} change={set} />
        <div role="status">
          {rows.length
            ? rows.map(({ item, parts }) => <Highlight key={item.label} parts={parts} />)
            : 'No matches'}
        </div>
      </div>
    </div>
  )
}
export function FilterGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Pass the current search term and a list of items with a string <code>label</code>. To search groups
        together, flatten them first. Render each result with <Link to="/docs/highlight">Highlight</Link> by
        passing its <code>parts</code> prop. This reuses the matches without searching twice.
      </p>
      <h2 id="api-reference">API reference</h2>
      <p>
        <code>filterAndSort(items, query)</code> returns an array of <code>{'{ item, parts }'}</code> in
        relevance order. Each part has <code>text</code> and a boolean <code>match</code>. The original items
        retain their fields and stay in their original array order.
      </p>
      <p>
        An empty or whitespace-only query returns every item in input order. A query with no matches returns
        an empty array.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Keep focus in the search input while updating results. Announce empty results with a status region and
        preserve each complete label.
      </p>
    </>
  )
}
