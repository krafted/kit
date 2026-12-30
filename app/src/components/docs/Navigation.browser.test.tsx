import { frameworks } from '../../lib/frameworks'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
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
    await expect.poll(() => host.querySelectorAll('#sections a[href^="#"]').length).toBe(6)
    const links = [...host.querySelectorAll<HTMLAnchorElement>('#sections a[href^="#"]')]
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

it('switches installation instructions without losing the active framework', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const response = {
    dependencies: ['vue'],
    files: [{ path: 'composer.ts', content: 'export const test = 1' }],
  }
  const request = vi.spyOn(window, 'fetch').mockResolvedValue(Response.json(response))
  try {
    root.render(<Instructions fw={frameworks[1]} />)
    const button = (text: string) =>
      [...host.querySelectorAll('button')].find((el) => el.textContent === text)!
    const command = () => host.querySelector<HTMLElement>('.terminal .snippet')?.dataset.source
    await expect.poll(command).toContain('composer-vue.json')
    button('bun').click()
    await expect.poll(command).toMatch(/^bunx .*composer-vue.json$/)
    button('Manual').click()
    await expect.poll(() => host.querySelector('ol a')?.getAttribute('href')).toBe('/r/composer-vue.json')
    expect(command()).toBe('pnpm add vue')
    expect(host.querySelectorAll('.steps > li')).toHaveLength(4)
    expect(host.querySelector<HTMLElement>('.manual-file .snippet')?.dataset.source).toBe(
      response.files[0].content,
    )
    button('composer.ts').click()
    await expect.poll(() => button('composer.ts').ariaExpanded).toBe('true')
  } finally {
    request.mockRestore()
    root.unmount()
    host.remove()
  }
})
