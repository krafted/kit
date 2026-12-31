import { Theme } from '../lib/theme'
import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { frameworks } from '../lib/frameworks'
import { ReadableCode } from './ReadableCode'
import '../site.css'

it('mounts pre-highlighted previews immediately, including disabled glow', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  host.className = 'snippet'
  host.style.width = '260px'
  const root = createRoot(host)
  const contents = frameworks[0].example.replace('true', 'false')
  try {
    root.render(<ReadableCode name="Chat.tsx" contents={contents} numbered />)
    const code = () => host.querySelector('diffs-container')?.shadowRoot?.querySelector('code')
    await expect.poll(() => code()?.textContent).toContain('glow={false}')
    expect(code()?.querySelector('span[style]')).toBeTruthy()
    expect(host.querySelector('pre')).toBeNull()
    const scroll = code()!
    const gutter = scroll.querySelector<HTMLElement>('[data-gutter]')!
    const left = gutter.getBoundingClientRect().left
    scroll.scrollLeft = 100
    expect(scroll.scrollLeft).toBeGreaterThan(0)
    expect(gutter.getBoundingClientRect().left).toBe(left)
    expect(getComputedStyle(gutter).backgroundColor).toBe('rgb(23, 23, 23)')
    const viewport = host.querySelector<HTMLElement>('diffs-container')!
    viewport.style.cssText = 'display:block;max-height:100px;overflow:auto'
    const content = scroll.querySelector<HTMLElement>('[data-content]')!
    await expect.poll(() => content.style.maskImage.split('linear-gradient').length).toBe(3)
    expect(content.style.maskComposite).toBe('intersect')
    const initial = gutter.style.maskImage
    viewport.scrollTop = 70
    await expect.poll(() => gutter.style.maskImage).not.toBe(initial)
    expect(viewport.style.maskImage).toBe('')
    expect(scroll.style.maskImage).toBe('')
  } finally {
    root.unmount()
    host.remove()
  }
})

it('changes token and gutter colors together without remounting the code block', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const render = (theme: 'light' | 'dark') => {
    host.style.colorScheme = theme
    host.style.setProperty('--code-bg', theme === 'dark' ? '#171717' : '#f6f7f8')
    root.render(
      <Theme value={theme}>
        <ReadableCode name="Chat.tsx" contents={frameworks[0].example} numbered />
      </Theme>,
    )
  }
  const shadow = () => host.querySelector('diffs-container')?.shadowRoot
  const color = () => getComputedStyle(shadow()!.querySelector('[data-content] span[style]')!).color
  try {
    render('dark')
    await expect.poll(shadow).toBeTruthy()
    const before = shadow()
    const dark = color()
    render('light')
    await expect.poll(color).not.toBe(dark)
    expect(shadow()).toBe(before)
    expect(getComputedStyle(before!.querySelector('[data-gutter]')!).backgroundColor).toBe(
      'rgb(246, 247, 248)',
    )
    render('dark')
    await expect.poll(color).toBe(dark)
  } finally {
    root.unmount()
    host.remove()
  }
})

it('keeps the number gutter clear and fades only the hidden edges of scrollable code', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  host.className = 'snippet'
  host.style.width = '260px'
  const root = createRoot(host)
  try {
    root.render(<ReadableCode name="Chat.tsx" contents={frameworks[0].example} numbered />)
    const code = () => host.querySelector('diffs-container')?.shadowRoot?.querySelector('code')
    await expect
      .poll(() => code()?.querySelector<HTMLElement>('[data-content]')?.style.maskImage)
      .toContain('linear-gradient')
    const scroll = code()!
    expect(scroll.style.maskImage).toBe('')
    const content = scroll.querySelector<HTMLElement>('[data-content]')!
    const number = scroll.querySelector('[data-column-number]')!
    expect(getComputedStyle(number).borderRightWidth).toBe('0px')
    const start = content.style.maskImage
    scroll.scrollLeft = 60
    await expect.poll(() => content.style.maskImage).not.toBe(start)
    const middle = content.style.maskImage
    scroll.scrollLeft = scroll.scrollWidth
    await expect.poll(() => content.style.maskImage).not.toBe(middle)
    expect(content.style.maskImage).toContain('linear-gradient')
    host.style.width = '1500px'
    await expect.poll(() => content.style.maskImage).toBe('')
  } finally {
    root.unmount()
    host.remove()
  }
})

it('highlights Lit template tags and attributes inside TypeScript even after wrapping', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const lit = frameworks.find((f) => f.id === 'lit')!
  const tokens = () =>
    Array.from(
      host
        .querySelector('diffs-container')!
        .shadowRoot?.querySelectorAll<HTMLElement>('[data-content] span[style]') ?? [],
    )
  function color(text: string) {
    return tokens()
      .find((t) => t.textContent.trim() === text)
      ?.style.getPropertyValue('--diffs-token-dark')
  }
  try {
    for (const wrap of [false, true]) {
      root.render(<ReadableCode name={lit.filename} contents={lit.example} numbered wrap={wrap} />)
      await expect.poll(() => color('kit-composer-box')).toBeTruthy()
      expect(color('size')).toBeTruthy()
      expect(color('"default"')).toBeTruthy()
      expect(new Set([color('kit-composer-box'), color('size'), color('"default"')]).size).toBe(3)
    }
  } finally {
    root.unmount()
    host.remove()
  }
})
