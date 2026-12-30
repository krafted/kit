import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { MobileContents } from './Navigation'
import { Instructions } from '../Install'
import { Reference } from './Reference'
import '../../site.css'
import './docs.css'

it('keeps mobile navigation aligned with the article and code inside the reading column', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    root.render(
      <>
        <MobileContents />
        <main className="docs" style={{ width: 284, display: 'block' }}>
          <article>
            <h1 id="preview">Composer</h1>
            <Instructions />
            <Reference />
          </article>
        </main>
      </>,
    )
    await expect.poll(() => host.querySelectorAll('#sections a').length).toBe(6)
    const links = [...host.querySelectorAll<HTMLAnchorElement>('#sections a')]
    const headings = [...host.querySelectorAll('article :is(h1,h2)')]
    expect(links.map((link) => link.hash)).toEqual(headings.map((heading) => '#' + heading.id))
    const column = host.querySelector('article')!
    expect(column.scrollWidth).toBe(column.clientWidth)
    host.querySelector<HTMLButtonElement>('.jump')!.click()
    expect(host.querySelector(':popover-open')).toBeTruthy()
    links[1].addEventListener('click', (event) => event.preventDefault())
    links[1].click()
    expect(host.querySelector(':popover-open')).toBeNull()
  } finally {
    root.unmount()
    host.remove()
  }
})
