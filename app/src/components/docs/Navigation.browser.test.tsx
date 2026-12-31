import { userEvent } from 'vitest/browser'
import { useFramework } from '../../lib/preferences'
import { FrameworkPicker } from './FrameworkPicker'
import { lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { Contents, MobileContents } from './Navigation'
import { FileSprite } from './FileIcon'
import { InstallTabs, Instructions } from '../Install'
import { Reference } from './Reference'
import '../../site.css'
import './docs.css'

it('keeps mobile navigation aligned with the article and code inside the reading column', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    root.render(
      <>
        <MobileContents name="Composer" />
        <main className="docs" style={{ width: 284, display: 'block' }}>
          <article>
            <h1 id="preview">Composer</h1>
            <Instructions />
            <Reference />
          </article>
        </main>
      </>,
    )
    await expect
      .poll(() => host.querySelectorAll('#sections nav[aria-label="On this page"] a').length)
      .toBe(6)
    const links = [...host.querySelectorAll<HTMLAnchorElement>('#sections nav[aria-label="On this page"] a')]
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
  try {
    host.className = 'docs'
    root.render(
      <>
        <FileSprite />
        <article>
          <PreferredInstructions />
        </article>
      </>,
    )
    const button = (text: string) =>
      [...host.querySelectorAll('button')].find((el) => el.textContent === text)!
    const command = () => host.querySelector<HTMLElement>('.terminal .snippet')?.dataset.source
    await expect.poll(command).toContain('composer-react.json')
    button('React').click()
    button('Vue').click()
    await expect.poll(command).toContain('composer-vue.json')
    button('pnpm').focus()
    await userEvent.keyboard('{End}')
    await expect.poll(command).toMatch(/^bunx .*composer-vue.json$/)
    expect(localStorage.getItem('kit.framework')).toBe('vue')
    expect(localStorage.getItem('kit.packageManager')).toBe('bun')
    checkControls(host)
    await checkLine(button('Command'))
    button('Command').focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect
      .poll(() => host.querySelector('ol a[download]')?.getAttribute('href'))
      .toBe('/r/composer-vue.zip')
    expect(command()).toBe('bun add @stylexjs/stylex lucide@^1.97.0')
    expect(host.querySelectorAll('.steps > li')).toHaveLength(2)
    expect(host.querySelector<HTMLElement>('.manual-file .snippet')?.dataset.source).toContain("from 'vue'")
    await checkLine(button('Manual'))
    checkHeaders(host)
    button('composer/composer.ts').click()
    await expect.poll(() => button('composer/composer.ts').ariaExpanded).toBe('true')
    await returnToCommand(button('Command'))
    await expect.poll(command).toMatch(/^bunx .*composer-vue.json$/)
  } finally {
    root.unmount()
    host.remove()
    localStorage.removeItem('kit.framework')
    localStorage.removeItem('kit.packageManager')
  }
})

function PreferredInstructions() {
  const [fw] = useFramework()
  return (
    <>
      <FrameworkPicker />
      <Instructions fw={fw} />
    </>
  )
}

function checkHeaders(host: HTMLElement) {
  const files = host.querySelectorAll('.manual-file,.terminal,article > .snippet')
  expect(files).toHaveLength(24)
  expect(host.textContent).toContain('composer/lib/context.ts')
  expect(host.textContent).toContain('composer/lib/anchor.ts')
  expect(host.textContent).toContain('composer/context.css')
  expect(host.textContent).toContain('composer/lib/completion.ts')
  expect(host.textContent).toContain('kbd/lib/kbd.stylex.ts')
  expect(host.textContent).toContain('glass/lib/refraction.ts')
  for (const file of files) {
    const icon = file.querySelector('use')!
    expect(icon.parentElement!.getAttribute('data-icon-token')).toBeTruthy()
    expect(icon.getBoundingClientRect().width).toBeGreaterThan(0)
    const start = file.querySelector('.file-icon')!
    expect(start.getBoundingClientRect().x - file.getBoundingClientRect().x).toBeCloseTo(16, 0)
  }
}

function checkControls(host: HTMLElement) {
  const shell = host.querySelector('.terminal .file-icon')!.getBoundingClientRect()
  const first = host.querySelector('.terminal [role=radiogroup]')!.getBoundingClientRect()
  expect(first.left - shell.right).toBe(12)
  const selected = host.querySelector<HTMLButtonElement>('.terminal [role=radio][aria-checked=true]')!
  expect(selected.value).toBe('bun')
  expect(getComputedStyle(selected.parentElement!, '::before').backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
}

async function returnToCommand(tab: HTMLButtonElement) {
  const list = tab.closest<HTMLElement>('[data-tabs-list]')!
  const changes: MutationRecord[] = []
  const observer = new MutationObserver((records) => changes.push(...records))
  observer.observe(list, { attributes: true, attributeFilter: ['data-before', 'data-after'] })
  tab.click()
  await checkLine(tab)
  expect(changes).toHaveLength(0)
  observer.disconnect()
}

async function checkLine(tab: HTMLButtonElement) {
  const list = tab.closest<HTMLElement>('[data-tabs-list]')!
  const line = () => getComputedStyle(list, '::after')
  expect(getComputedStyle(tab).paddingInlineStart).toBe('0px')
  expect(getComputedStyle(tab).paddingInlineEnd).toBe('0px')
  await expect.poll(() => new DOMMatrix(line().transform).a).toBe(tab.offsetWidth)
  await expect.poll(() => new DOMMatrix(line().transform).m41).toBe(tab.offsetLeft)
  expect(line().height).toBe('2px')
  expect(list.scrollWidth).toBe(list.clientWidth)
  expect(list.matches('[data-before],[data-after]')).toBe(false)
}

it('keeps the command panel in place until the manual is ready', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const { promise, resolve } = Promise.withResolvers<void>()
  const Guide = lazy(async () => {
    await promise
    return { default: () => <p>Manual steps</p> }
  })
  try {
    host.className = 'docs'
    root.render(
      <InstallTabs command="bunx shadcn@latest add https://kit.krafted.dev/r/button-react.json">
        <Guide />
      </InstallTabs>,
    )
    await expect.poll(() => host.querySelector('.terminal')).toBeTruthy()
    const tabs = host.querySelector<HTMLElement>('.install-tabs')!
    const height = tabs.offsetHeight
    const manual = tabs.querySelector<HTMLButtonElement>('[role=tab][data-value=manual]')!
    manual.click()
    await expect.poll(() => tabs.ariaBusy).toBe('true')
    expect(tabs.offsetHeight).toBe(height)
    expect(manual.ariaSelected).toBe('false')
    expect(tabs.querySelector('.terminal')).toBeTruthy()
    resolve()
    await expect.poll(() => tabs.ariaBusy).toBe('false')
    expect(manual.ariaSelected).toBe('true')
    expect(tabs.textContent).toContain('Manual steps')
  } finally {
    resolve()
    root.unmount()
    host.remove()
  }
})

it('returns the contents highlight to the current section after hovering another link', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    root.render(
      <>
        <style>{'.contents { display: flex !important; position: fixed; top: 0; right: 0; }'}</style>
        <Contents />
        <div style={{ height: '150vh' }} />
        <h2 id="usage">Usage</h2>
        <div style={{ height: '150vh' }} />
      </>,
    )
    const current = () => host.querySelector('[aria-current="location"]')?.textContent
    await expect.poll(current).toBe('Installation')
    host.querySelector('h2')!.scrollIntoView()
    await expect.poll(current).toBe('Usage')
    const list = host.querySelector<HTMLElement>('.library-links')!
    const y = () => list.style.getPropertyValue('--link-y')
    const [first, second] = list.querySelectorAll('a')
    await expect.poll(y).toBe(second.offsetTop + 'px')
    await userEvent.hover(first)
    await expect.poll(y).toBe(first.offsetTop + 'px')
    expect(current()).toBe('Usage')
    await userEvent.unhover(first)
    await expect.poll(y).toBe(second.offsetTop + 'px')
    window.scrollTo(0, document.body.scrollHeight)
    await expect.poll(current).toBe('Accessibility')
  } finally {
    root.unmount()
    host.remove()
  }
})
