import { interactions } from './interactions'
import { chromium, webkit, type Page } from 'playwright'
import { PNG } from 'pngjs'
import pixelmatch from 'pixelmatch'
import { rm } from 'node:fs/promises'

const frameworks = ['react', 'vue', 'solid', 'lit', 'svelte', 'remix']
const manifest = await Bun.file('packages/react/package.json').json()
const names =
  process.argv.length > 2 ? process.argv.slice(2) : Object.keys(manifest.exports).map((k) => k.slice(2))
const server = Bun.serve({
  port: 0,
  hostname: '127.0.0.1',
  fetch(request) {
    const path = new URL(request.url).pathname
    return new Response(Bun.file('app/dist/client' + path + (path.startsWith('/docs/') ? '/index.html' : '')))
  },
})
const engine = process.env.KIT_BROWSER === 'webkit' ? webkit : chromium
const browser = await engine.launch()
const failures: string[] = []
const dir = '.tools/visual/' + engine.name() + '/'
await rm(dir, { recursive: true, force: true })
async function setup(framework: string) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
    colorScheme: 'dark',
  })
  page.setDefaultTimeout(18000)
  page.on('pageerror', (e) => {
    failures.push(framework + ' ' + e.message)
  })
  await page.addInitScript((value) => localStorage.setItem('kit.framework', value), framework)
  return page
}
async function load(page: Page, index: number, name: string) {
  await page.mouse.move(0, 0)
  await page.goto(server.url + 'docs/' + name, { waitUntil: 'domcontentloaded' })
  const example = page.locator('article .example').first()
  if (index)
    await example
      .locator('[data-example-framework="' + frameworks[index] + '"] > *')
      .first()
      .waitFor({ state: 'attached' })
  // The selected framework and source snippet differ behind translucent overlays.
  await page.addStyleTag({
    content:
      '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}.framework-picker,.example .demo-source{visibility:hidden}',
  })
  // The rounded modal corners reveal the framework-specific usage text underneath.
  if (name === 'dialog')
    await page.addStyleTag({
      content: 'article > :not(:has([data-dialog])):not(.example){visibility:hidden}',
    })
  await page.evaluate(() => document.fonts.ready)
}
async function stabilizeMedia(page: Page) {
  const ready = () =>
    Array.from(
      document.querySelectorAll<HTMLVideoElement>('article .example video,dialog[open] video'),
    ).every((video) => video.readyState >= 2 && !video.seeking)
  await page.waitForFunction(ready)
  await page.evaluate(async () => {
    for (const video of document.querySelectorAll<HTMLVideoElement>(
      'article .example video,dialog[open] video',
    )) {
      video.pause()
      if (video.currentTime !== 0) video.currentTime = 0
    }
    await Promise.all(
      Array.from(document.querySelectorAll<HTMLImageElement>('dialog[open] img'), (img) => img.decode()),
    )
  })
  await page.waitForFunction(ready)
}
async function capture(page: Page) {
  const stage = page.locator('article .example :is(.primitive-demo,.stage)').first()
  await page.evaluate(() => window.scrollTo(0, 0))
  await stabilizeMedia(page)
  await stage.evaluate(async (el) => {
    await Promise.all(Array.from(el.querySelectorAll('img'), (img) => img.decode()))
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  })
  return stage.screenshot({ animations: 'disabled' })
}
async function compare(key: string, shots: Buffer[]) {
  const base = PNG.sync.read(shots[0])
  for (const [index, shot] of shots.entries()) {
    if (!index) continue
    await compareShot(key, base, shots[0], shot, frameworks[index])
  }
}
async function compareShot(key: string, base: PNG, reference: Buffer, shot: Buffer, framework: string) {
  const image = PNG.sync.read(shot)
  const { width, height } = base
  const diff = new PNG({ width, height })
  const pixels = difference(base, image, diff)
  if (!pixels) return
  const path = dir + key + '/'
  await Bun.write(path + 'react.png', reference)
  await Bun.write(path + framework + '.png', shot)
  await Bun.write(path + framework + '-diff.png', PNG.sync.write(diff))
  const issue = key + ' ' + framework + ' ' + (pixels < 0 ? 'size' : pixels)
  failures.push(issue)
  console.log(issue)
}
function difference(base: PNG, image: PNG, diff: PNG) {
  const { width, height } = base
  if (image.width !== width || image.height !== height) return -1
  return pixelmatch(base.data, image.data, diff.data, width, height, { threshold: 0.08 })
}
const controls = 'article .example .preview-controls [role=menu]'
async function options(index: number) {
  return pages[0]
    .locator(controls)
    .nth(index)
    .evaluate((el) =>
      Array.from(el.querySelectorAll('[role=menuitemradio]'), (node) => ({
        name: node.textContent!.trim(),
        checked: node.ariaChecked === 'true',
      })),
    )
}
async function choose(index: number, item: number) {
  await Promise.all(
    pages.map(async (page) => {
      const menu = page.locator(controls).nth(index)
      await menu.evaluate((el, i) => {
        const button = el.parentElement!.querySelector('button')!
        button.click()
        el.querySelectorAll<HTMLElement>('[role=menuitemradio]')[i].click()
        button.blur()
      }, item)
    }),
  )
}
async function settings(key: string, index: number) {
  const values = await options(index)
  const initial = values.findIndex((o) => o.checked)
  for (const [i, value] of values.entries()) {
    if (i === initial) continue
    await choose(index, i)
    await ready(key, value.name)
    await snapshot(key + '-' + index + '-' + value.name.replace(/\W+/g, '-'))
    await nested(key, value.name)
    await choose(index, initial)
  }
}
async function ready(key: string, value: string) {
  if (key + '-' + value !== 'composer-On') return
  await Promise.all(
    pages.map((p) => p.locator('article .ak-attachments [data-lightbox-trigger]').nth(1).waitFor()),
  )
}
async function nested(key: string, value: string) {
  if (key + '-' + value === 'slider-Scrubber') return scrub()
  if (key === 'dialog') return openDialog(value)
  await nestedControls(key, value)
}
async function nestedControls(key: string, value: string) {
  if (key === 'truncate') await settings('ellipsis', 1)
  if (key + '-' + value === 'composer-On') await strip()
}
async function scrub() {
  await Promise.all(
    pages.map((page) => page.locator('article .example input[type=range]').first().press('ArrowLeft')),
  )
  await snapshot('slider-scrubber-focus')
  await Promise.all(
    pages.map(async (page) => {
      const range = page.locator('article .example input[type=range]').first()
      await range.hover()
      await page.mouse.down()
      await page.locator('.kit-slider[data-variant="scrubber"][data-pressed]').waitFor()
    }),
  )
  await snapshot('slider-scrubbing')
  await Promise.all(pages.map((page) => page.mouse.up()))
}
async function openDialog(value: string) {
  const triggers = pages.map((p) => p.locator('article [data-dialog-trigger]').first())
  await Promise.all(triggers.map((trigger) => trigger.press('Enter')))
  await snapshot('dialog-active-' + value, '[data-dialog-content]:modal')
  await Promise.all(pages.map((p) => p.keyboard.press('Escape')))
  await Promise.all(
    triggers.map((trigger) =>
      trigger.evaluate((el) => {
        if (document.activeElement !== el) throw Error('Dialog did not restore trigger focus')
        // The next settings snapshot starts without a focused control.
        ;(el as HTMLElement).blur()
      }),
    ),
  )
}
async function strip() {
  const buffer = Buffer.from(await Bun.file('app/public/gallery/hills.jpg').arrayBuffer())
  await Promise.all(
    pages.map(async (page) => {
      const files = Array.from({ length: 14 }, (_, i) => ({
        name: 'Photo-' + i + '.jpg',
        mimeType: 'image/jpeg',
        buffer,
      }))
      await page.locator('article .stage input[type=file]').setInputFiles(files)
      const row = page.locator('article .ak-attachments[data-after]').first()
      await row.waitFor()
      await row.evaluate((el) => (el.scrollLeft = el.scrollWidth))
      await page.locator('article .ak-attachments[data-before]:not([data-after])').first().waitFor()
    }),
  )
  await snapshot('composer-strip-end')
  await Promise.all(pages.map((page) => page.locator('article .ak-attachment').last().hover()))
  await snapshot('composer-remove')
  await Promise.all(
    pages.map(async (page) => {
      const buttons = page.locator('article .ak-remove')
      const count = await buttons.count()
      await buttons.last().click()
      await page.waitForFunction(
        (n) => document.querySelectorAll('article .ak-remove').length === n,
        count - 1,
      )
      await page.mouse.move(0, 0)
    }),
  )
  await Promise.all(
    pages.map(async (page) => {
      await page
        .getByRole('button', { name: 'Reset example' })
        .evaluate((button) => (button as HTMLElement).click())
      await page.locator('article .ak-attachments').waitFor({ state: 'detached' })
    }),
  )
}
async function compose() {
  await Promise.all(
    pages.map(async (page) => {
      const stage = page.locator('article .stage').first()
      await stage.locator('.ak-action').evaluate((el) => (el as HTMLElement).click())
      await stage.locator('.ak-editor').focus()
      await stage.locator('.ak-completion kbd').waitFor()
      await page.keyboard.type('Rev')
      await stage.locator('.ak-completion kbd').waitFor()
    }),
  )
  await snapshot('composer-inline')
  await Promise.all(
    pages.map(async (page) => {
      await page.keyboard.press('Tab')
      await page.waitForFunction(
        () =>
          document.querySelector<HTMLTextAreaElement>('article .stage textarea')?.value ===
          'Review the latest changes and summarize the results.',
      )
      await page.keyboard.type(' @map')
      await page.locator('article [data-suggestions] [role=option]').first().waitFor()
    }),
  )
  await snapshot('composer-menu')
  await Promise.all(
    pages.map(async (page) => {
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Tab')
      await page.locator('article [data-suggestion-token]').first().waitFor()
    }),
  )
  await snapshot('composer-token')
}
let mode = 'desktop'
let count = 0
async function snapshot(key: string, overlay?: string) {
  console.log(mode, key)
  count++
  await compare(mode + '/' + key, await Promise.all(pages.map(capture)))
  if (overlay)
    await compare(
      mode + '/' + key + '-panel',
      await Promise.all(
        pages.map((page) => page.locator(overlay).first().screenshot({ animations: 'disabled' })),
      ),
    )
}
async function exercise(name: string) {
  await variants(name)
  await interactions(name, pages, snapshot)
}
async function variants(name: string) {
  await snapshot(name)
  const total = await pages[0].locator(controls).count()
  console.log('checking', name, total)
  for (let i = 0; i < total; i++) await settings(name, i)
  if (name === 'composer') await compose()
}
const pages = await Promise.all(frameworks.map(setup))
try {
  for (mode of ['desktop', 'mobile']) {
    const mobile = mode === 'mobile'
    await Promise.all(
      pages.map(async (p) => {
        await p.setViewportSize({ width: mobile ? 390 : 1440, height: 1000 })
        await p.emulateMedia({ colorScheme: mobile ? 'light' : 'dark' })
      }),
    )
    for (const name of names) {
      try {
        await Promise.all(pages.map((p, i) => load(p, i, name)))
        await exercise(name)
      } catch (e) {
        const error = mode + '/' + name + ' ' + String(e)
        failures.push(error)
        console.error(error)
      }
    }
  }
  console.log(count, 'states', failures.length, 'errors')
  if (failures.length) throw Error(failures.slice(0, 4).join('\n'))
} finally {
  await browser.close()
  server.stop()
}
