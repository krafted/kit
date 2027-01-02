import { PNG } from 'pngjs'
import { observeComposer } from './first-paint'
import { chromium, type Page } from 'playwright'
import assert from 'node:assert/strict'

// Exercise the production assets, including the runtime selected at hydration.
const frameworks = ['react', 'vue', 'solid', 'lit', 'svelte', 'remix']
const manifest = await Bun.file('packages/react/package.json').json()
const pages = Object.keys(manifest.exports).map((key) => key.slice(2))
const server = Bun.serve({
  port: 0,
  hostname: '127.0.0.1',
  fetch(request) {
    const path = new URL(request.url).pathname
    return new Response(Bun.file('app/dist/client' + path + (path.startsWith('/docs/') ? '/index.html' : '')))
  },
})
const browser = await chromium.launch()
const failures: string[] = []
async function contextRing(page: Page) {
  const ring = page.locator('article .ak-context').first()
  await ring.hover()
  const panel = page.locator('.ak-context-panel:popover-open')
  const edge = await ring.evaluate((el) => el.getBoundingClientRect().right + 24)
  assert.equal(await panel.evaluate((el: HTMLElement) => el.offsetWidth), 384)
  const right = await panel.evaluate((el: HTMLElement) => el.offsetLeft + el.offsetWidth)
  assert.ok(Math.abs(edge - right) < 2)
  await panel.locator('div[data-part]').first().hover()
  assert.equal(await panel.locator('[data-muted]').count(), 6)
  await panel.locator('.ak-budget i').nth(1).hover()
  assert.equal(await panel.locator('div[data-part]:not([data-muted])').getAttribute('data-part'), '1')
  await page.keyboard.press('Escape')
  await panel.waitFor({ state: 'detached' })
  await page.mouse.move(0, 0)
}
async function composer(page: Page) {
  const stage = page.locator('article .example .stage').first()
  await stage.locator('.ak-editor').waitFor()
  await stage.locator('.ak-box > .ak-completion [data-kbd] i[aria-label="tab"]').waitFor()
  await stage.locator('[data-layout-ready]').waitFor()
  assert.equal(
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-paint-checked', '')
      return document.documentElement.dataset.paintError
    }),
    undefined,
  )
  await contextRing(page)
  await page.keyboard.type('Rev')
  await stage.locator('.ak-completion kbd').waitFor()
  await page.keyboard.press('Tab')
  assert.equal(
    await stage.locator('textarea').inputValue(),
    'Review the latest changes and summarize the results.',
  )
  for (const sigil of ['@', '/', '$']) {
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.type(sigil)
    await stage.locator('[data-suggestions] [role=option]').first().waitFor()
    await page.keyboard.press('Tab')
    await stage.locator('[data-suggestion-token]').waitFor()
    assert.match(await stage.locator('textarea').inputValue(), /^\[.+\]\(kit:/)
  }
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('@map')
  await stage.locator('[data-suggestions] [role=option]').first().waitFor()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Tab')
  await stage.locator('[data-suggestion-token]').waitFor()
  assert.equal(await stage.locator('textarea').inputValue(), '[MAP-38](kit:context/MAP-38) ')
  await stage
    .locator('input[type=file]')
    .setInputFiles(['app/public/gallery/lake.jpg', 'app/public/gallery/hills.jpg'])
  const triggers = stage.locator('.ak-attachments [data-lightbox-trigger]')
  await triggers.first().click()
  assert.equal(await triggers.count(), 2)
  await page.locator('dialog[open]').first().waitFor()
  await page.keyboard.press('Escape')
  await stage.locator('.ak-attachment').first().hover()
  await stage.getByRole('button', { name: 'Remove lake.jpg' }).click()
  await stage.locator('[data-lightbox-trigger][aria-label="lake.jpg"]').waitFor({ state: 'detached' })
  assert.equal(await triggers.count(), 1)
  assert.equal(await page.locator('dialog[open]').count(), 0)
}
async function preview(page: Page, framework: string, name: string) {
  await page.goto(server.url + 'docs/' + name, { waitUntil: 'domcontentloaded' })
  const example = page.locator('article .example').first()
  await example.waitFor()
  if (framework !== 'react')
    await example
      .locator('[data-example-framework="' + framework + '"] > *')
      .first()
      .waitFor({ state: 'attached' })
  await page
    .locator('[data-api-framework="' + framework + '"] table')
    .first()
    .waitFor({ state: 'attached' })
  await checks[name]?.(page)
  await example.getByRole('button', { name: 'View code', exact: true }).click()
  await verifyCode(page, framework, name)
}
async function verifyCode(page: Page, framework: string, name: string) {
  const snippet = page.locator('.demo-source .snippet')
  await snippet.locator('code').first().waitFor()
  assert.equal(await snippet.count(), 1)
  const heading = await snippet.locator('.snippet-heading').innerText()
  assert.ok(heading.toLowerCase().startsWith(name.split('-')[0]), name + ' example titled ' + heading)
  const usage = page.locator('article > .snippet .snippet-heading')
  const titles = await usage.allInnerTexts()
  titles.forEach((title) => assert.equal(title, heading))
  const source = await snippet.getAttribute('data-source')
  const markers: Record<string, string> = {
    lit: 'LitElement',
    vue: '<template>',
    svelte: '<script lang="ts">',
    remix: 'handle: Handle',
    react: 'export function Example()',
    solid: 'export function Example()',
  }
  assert.ok(source?.includes(markers[framework]))
  if (name === 'composer') await attachments(page)
}
async function attachments(page: Page) {
  await page.getByRole('button', { name: 'Attachments off' }).click()
  await page.getByRole('menuitemradio', { name: 'On', exact: true }).click()
  const snippet = page.locator('.demo-source .snippet')
  await page.locator('.demo-source [data-source*="lake.jpg"]').waitFor()
  const value = (await snippet.getAttribute('data-source'))!
  assert.equal(value.match(/https:\/\/kit.krafted.dev\/gallery\/\w+.jpg/g)?.length, 2)
  assert.ok(value.includes('hills.jpg'))
}
async function toolbar(page: Page) {
  const bar = page.getByRole('toolbar', { name: 'Canvas tools' })
  const plus = bar.getByRole('button', { name: 'Zoom in' })
  // React may have painted the server markup before keyboard behavior is attached.
  await bar.locator('button[tabindex="-1"]').first().waitFor()
  await plus.hover()
  await bar.locator('[data-kit-tip]:popover-open').filter({ hasText: 'Zoom in' }).waitFor()
  const trigger = await plus.elementHandle()
  await plus.click()
  await bar.getByText('125%', { exact: true }).waitFor()
  assert.ok(await trigger.evaluate((el) => el.isConnected), 'Zoom should preserve its tooltip trigger')
  await plus.press('ArrowRight')
  assert.ok(await bar.getByRole('button', { name: 'Fit to canvas' }).evaluate((el) => el.matches(':focus')))
  const grid = bar.getByRole('button', { name: 'Grid' })
  await grid.click()
  await bar.locator('button[aria-pressed=true]').waitFor()
  await page.getByRole('button', { name: 'Example zoom' }).click()
  await page.getByRole('menuitemradio', { name: 'Capture' }).click()
  await bar.getByRole('radio', { name: 'Front' }).press('ArrowRight')
  const selected = bar.locator('[role=radio][aria-checked=true]')
  await selected.filter({ hasText: '3D' }).waitFor()
  await selected.hover()
  await page.mouse.down()
  await bar.locator('[data-lifted]').waitFor()
  await bar.getByRole('radio', { name: 'Front' }).hover()
  await bar.locator('[data-sliding]').waitFor()
  await page.mouse.up()
  await selected.filter({ hasText: 'Front' }).waitFor()
  await page.getByRole('button', { name: 'Example capture' }).click()
  await page.getByRole('menuitemradio', { name: 'Playback' }).click()
  const speed = bar.locator('.kit-field select[aria-label="Playback speed"]')
  await speed.selectOption({ label: '1.5×' })
  assert.equal(await speed.inputValue(), '1.5×')
}
async function touchSheet() {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(5000)
  try {
    await page.goto(server.url + 'docs/dialog')
    const trigger = page.locator('article [data-dialog-trigger]').first()
    const panel = page.locator('dialog:modal')
    await page.locator('[data-api-framework=react] table').first().waitFor({ state: 'attached' })
    await trigger.tap()
    const box = await panel.boundingBox()
    assert.ok(box && Math.abs(box.y + box.height - 836) < 1)
    await pullDown(page, box.y + 20, 16)
    assert.ok(await panel.isVisible())
    await pullDown(page, box.y + 20, 106)
    await panel.waitFor({ state: 'hidden' })
    await trigger.tap()
    await pullDown(page, box.y + 60, 96)
    await panel.waitFor({ state: 'hidden' })
    await checkModalTint(page)
    await page.getByRole('button', { name: 'Outside close' }).tap()
    await page.getByRole('menuitemradio', { name: 'Ignore' }).tap()
    await trigger.tap()
    await page.touchscreen.tap(12, 18)
    assert.ok(await panel.isVisible())
    await panel.getByRole('button', { name: 'Got it' }).tap()
    await panel.waitFor({ state: 'hidden' })
    await page.getByRole('button', { name: 'Page scale off' }).tap()
    await page.getByRole('menuitemradio', { name: 'On', exact: true }).tap()
    await fullSheet(page)
    assert.equal(await page.evaluate(() => getComputedStyle(document.body).transform), 'none')
    await page.keyboard.press('Escape')
    await panel.waitFor({ state: 'hidden' })
    await scaledSheet(page)
  } finally {
    await page.close()
  }
}
async function checkModalTint(page: Page) {
  await page.getByRole('button', { name: 'Presentation auto' }).tap()
  await page.getByRole('menuitemradio', { name: 'Modal', exact: true }).tap()
  await page.locator('article [data-dialog-trigger]').first().tap()
  const edge = page.locator('dialog:modal [data-dialog-edge]:popover-open')
  const sample = await edge.evaluate((el) => {
    const box = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    return [box.top < innerHeight - 4, box.bottom > innerHeight, style.backgroundClip, style.pointerEvents]
  })
  assert.deepEqual(sample, [true, true, 'content-box', 'none'])
  await page.touchscreen.tap(195, 840)
  await page.locator('dialog:modal').waitFor({ state: 'hidden' })
  await page.locator('[data-dialog-edge]:popover-open').waitFor({ state: 'detached' })
  await page.getByRole('button', { name: 'Presentation modal' }).tap()
  await page.getByRole('menuitemradio', { name: 'Auto', exact: true }).tap()
}
async function scaledSheet(page: Page) {
  await page.getByRole('button', { name: 'Sheet scale off' }).tap()
  await page.getByRole('menuitemradio', { name: 'On', exact: true }).tap()
  await page.getByRole('button', { name: 'Material solid' }).tap()
  await page.getByRole('menuitemradio', { name: 'Glass' }).tap()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.evaluate(() => scrollTo({ top: 100, behavior: 'instant' }))
  const trigger = page.locator('article [data-dialog-trigger]').first()
  await trigger.tap()
  const panel = page.locator('dialog:modal')
  await page.waitForFunction(() => new DOMMatrix(getComputedStyle(document.body).transform).a === 0.94)
  await panel.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
  assert.ok(await panel.evaluate((el) => getComputedStyle(el).backdropFilter.includes('blur')))
  assert.ok(await panel.evaluate((el) => getComputedStyle(el).backgroundColor.startsWith('rgba(')))
  const box = await panel.boundingBox()
  assert.ok(box)
  await pullDown(page, box.y + 20, 16, async () => {
    const scale = await page.evaluate(() => new DOMMatrix(getComputedStyle(document.body).transform).a)
    assert.ok(scale > 0.94 && scale < 1)
    assert.ok((await panel.boundingBox())!.width < box.width)
  })
  await page.waitForFunction(() => new DOMMatrix(getComputedStyle(document.body).transform).a === 0.94)
  await pullDown(page, box.y + 20, 310)
  await panel.waitFor({ state: 'hidden' })
  await page.waitForFunction(() => getComputedStyle(document.body).transform === 'none')
  assert.equal(await page.evaluate(() => scrollY), 100)
  assert.ok(await trigger.evaluate((el) => el === document.activeElement))
}
async function fullSheet(page: Page) {
  await page.getByRole('button', { name: 'Size md' }).tap()
  await page.getByRole('menuitemradio', { name: 'Full' }).tap()
  await page.locator('article [data-dialog-trigger]').first().tap()
  const panel = page.locator('dialog:modal')
  const start = await panel.boundingBox()
  assert.ok(start && start.y >= 12 && start.y + start.height === 844)
  assert.ok(await panel.evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius) > 0))
  assert.ok(
    await panel.evaluate((el) => {
      const style = getComputedStyle(el)
      return (
        style.borderBottomWidth === '0px' && style.transform === 'none' && el.scrollHeight === el.clientHeight
      )
    }),
  )
  await pullDown(page, start.y + 20, 20, async () => {
    const drag = await panel.boundingBox()
    assert.ok(drag && drag.y > start.y && drag.width === start.width)
  })
  assert.deepEqual(await panel.boundingBox(), start)
  await checkBottomEdge(page)
}
async function checkBottomEdge(page: Page) {
  const panel = page.locator('dialog:modal')
  // WebKit samples the bottom midpoint 4px inside the viewport.
  const sampled = await panel.evaluate((el) => {
    const edge = document.elementFromPoint(innerWidth / 2, innerHeight - 4)!
    return [
      edge.matches('[data-dialog-edge]') && edge.clientHeight > 10,
      getComputedStyle(edge).position,
      getComputedStyle(edge).backgroundColor === getComputedStyle(el).backgroundColor,
    ]
  })
  assert.deepEqual(sampled, [true, 'fixed', true])
  // Simulate browser chrome outside the visible area. Only the paint should extend below it.
  await panel.evaluate((el) => el.style.setProperty('--dialog-height', '760px'))
  const visible = await panel.boundingBox()
  assert.ok(visible && visible.y + visible.height === 760)
  // Check both sides as well as the center so an abruptly ending border fails.
  const strip = await page.screenshot({ clip: { x: 0, y: 750, width: 390, height: 94 } })
  const { data, width } = PNG.sync.read(strip)
  const fill = data.readUInt32BE(Math.floor(width / 2) * 4)
  for (let offset = 0; offset < data.length; offset += 4) assert.equal(data.readUInt32BE(offset), fill)
}
async function pullDown(page: Page, y: number, dy: number, during?: () => Promise<void>) {
  const session = await page.context().newCDPSession(page)
  const point = (step: number) => [{ x: 166, y: y + (dy * step) / 6 }]
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(0) })
  for (let i = 1; i <= 6; i++)
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(i) })
  await during?.()
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await session.detach()
}
async function holdZoom(page: Page) {
  const zoom = page.getByRole('button', { name: 'Zoom in', exact: true })
  const rect = await zoom.boundingBox()
  assert.ok(rect)
  const session = await page.context().newCDPSession(page)
  const touchPoints = [{ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }]
  const tip = page.locator('[data-kit-tip]:popover-open').filter({ hasText: 'Zoom in' })
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints })
  await tip.waitFor()
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await session.detach()
  await tip.waitFor({ state: 'detached' })
  assert.equal(await page.getByRole('button', { name: 'Reset zoom' }).textContent(), '100%')
}
async function touchToolbar() {
  const page = await browser.newPage({
    viewport: { width: 340, height: 700 },
    hasTouch: true,
    colorScheme: 'dark',
  })
  page.setDefaultTimeout(6000)
  try {
    await page.goto(server.url + 'docs/toolbar')
    const bar = page.getByRole('toolbar', { name: 'Canvas tools' })
    await page.locator('[data-api-framework=react] table').first().waitFor({ state: 'attached' })
    await holdZoom(page)
    await bar.getByRole('button', { name: 'Zoom in' }).tap()
    await bar.getByText('125%').waitFor()
    assert.ok(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth))
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
    assert.equal(await bar.evaluate((el) => getComputedStyle(el).backdropFilter), 'none')
  } finally {
    await page.close()
  }
}
const checks: Record<string, (page: Page) => Promise<void>> = {
  composer,
  toolbar,
  async highlight(page) {
    const field = page.locator('.highlight-example .kit-field input[type=search]')
    await field.fill('notes')
    await page.locator('.highlight-example mark').filter({ hasText: /notes/i }).waitFor()
    assert.equal(await field.evaluate((el) => el === document.activeElement), true)
  },
  async dialog(page) {
    const trigger = page.locator('article [data-dialog-trigger]').first()
    const panel = page.getByRole('dialog', { name: 'Project access' })
    await trigger.click()
    await panel.waitFor()
    assert.equal(await page.evaluate(() => getComputedStyle(document.body).transform), 'none')
    assert.ok(await panel.evaluate((el) => el.matches(':modal') && el.contains(document.activeElement)))
    await page.keyboard.press('Escape')
    await panel.waitFor({ state: 'hidden' })
    assert.ok(await trigger.evaluate((el) => el === document.activeElement))
    await trigger.click()
    await page.mouse.click(8, 8)
    await panel.waitFor({ state: 'hidden' })
  },
  async field(page) {
    const form = page.locator('.field-stage form')
    const email = form.getByLabel('Email address')
    const submit = form.getByRole('button', { name: 'Validate' })
    await submit.click()
    await form.locator('[data-error]').waitFor()
    assert.equal(await email.evaluate((el) => document.activeElement === el), true)
    await email.fill('person@example.com')
    await form.getByLabel('Notifications').selectOption('Only mentions')
    await form.getByLabel('Include replies').check()
    await submit.click()
    await form.getByText('Looks good').waitFor()
    assert.deepEqual(await form.evaluate((el) => Object.fromEntries(new FormData(el as HTMLFormElement))), {
      email: 'person@example.com',
      frequency: 'Only mentions',
      replies: 'on',
    })
    await form.getByRole('button', { name: 'Reset' }).click()
    assert.equal(await email.inputValue(), '')
    assert.equal(await form.getByLabel('Include replies').isChecked(), false)
  },
  async accordion(page) {
    const summaries = page.locator('article .example summary')
    await summaries.first().click()
    await summaries.first().press('ArrowDown')
    assert.ok(await summaries.nth(1).evaluate((el) => el === document.activeElement))
    await page.keyboard.press('Enter')
    await page.locator('article details[open]').filter({ hasText: 'Can I share' }).waitFor()
    assert.equal(await page.locator('article .example details[open]').count(), 1)
  },
  async slider(page) {
    const rail = page.locator('article .example .kit-slider').first()
    const input = rail.locator('input')
    await rail.locator('.kit-slider-track > span').first().waitFor({ state: 'attached' })
    assert.equal(await rail.locator('.kit-slider-track > span').count(), 4)
    await input.press('Home')
    await input.press('ArrowRight')
    assert.equal(await input.inputValue(), '1')
    assert.equal(
      await rail.evaluate((el) => getComputedStyle(el).getPropertyValue('--slider-progress')),
      '0.01',
    )
    const tip = page.locator('[data-value-tip]:popover-open')
    await tip.filter({ hasText: /^1$/ }).waitFor()
    await input.press('Escape')
    await tip.waitFor({ state: 'detached' })
    await page.getByRole('button', { name: 'Variant default' }).click()
    await page.getByRole('menuitemradio', { name: 'Scrubber' }).click()
    await rail.locator('.kit-slider-thumb').waitFor({ state: 'hidden' })
    await input.hover()
    await page.mouse.down()
    await page.locator('.kit-slider[data-pressed]').waitFor()
    const rect = await input.boundingBox()
    assert.ok(rect)
    const x = rect.x + rect.width * 0.75
    await page.mouse.move(x, rect.y + rect.height / 2)
    await tip.filter({ hasText: /^75$/ }).waitFor()
    await page.waitForFunction((x) => {
      const box = document.querySelector('[data-value-tip]:popover-open')!.getBoundingClientRect()
      return Math.abs(box.x + box.width / 2 - x) < 3
    }, x)
    await page.mouse.up()
    await tip.waitFor({ state: 'detached' })
    await input.press('End')
    assert.equal(await input.inputValue(), '100')
  },
  async toggle(page) {
    const sample = page.locator('article .example label').first()
    const input = sample.locator('input')
    assert.ok(await input.isChecked())
    await sample.click()
    assert.ok(!(await input.isChecked()))
  },
  async button(page) {
    await page.getByRole('button', { name: 'Material flat' }).click()
    await page.getByRole('menuitemradio', { name: 'Glass' }).click()
    await page.locator('article .example button.kit-button-glass').first().waitFor()
    await page.locator('article .example button:has-text("Send")').first().click()
    await page.locator('article .example button:has-text("Sent")').first().waitFor()
  },
  async tabs(page) {
    await page.locator('article .example [role=tab]:has-text("Files")').first().click()
    await page.locator('article .example').first().getByText('README.md').first().waitFor()
  },
  async popover(page) {
    const trigger = page.getByRole('button', { name: 'Project details' })
    await trigger.click()
    const panel = page.locator('[data-kit-popover]:popover-open')
    await panel.waitFor()
    await page.waitForFunction(
      () => document.querySelector<HTMLElement>('[data-kit-popover]:popover-open')?.style.transformOrigin,
    )
    await page.keyboard.press('Escape')
    await panel.waitFor({ state: 'detached' })
  },
  async menu(page) {
    const example = page.locator('article .example').first()
    await example.locator('button:has-text("Actions")').first().click()
    await example.locator('button:has-text("Copy")').first().click()
    await example.getByText('Copy selected', { exact: true }).waitFor()
  },
}
async function verify(framework: string) {
  const page = await browser.newPage()
  page.setDefaultTimeout(8000)
  let name = ''
  page.on('pageerror', (error) => failures.push(framework + '/' + name + ' ' + error.message))
  await page.addInitScript((value) => localStorage.setItem('kit.framework', value), framework)
  await page.addInitScript(observeComposer, framework)
  for (name of pages) {
    try {
      await preview(page, framework, name)
    } catch (error) {
      failures.push(framework + '/' + name + ' ' + String(error))
    }
  }
  await page.close()
}
try {
  await touchSheet()
  await touchToolbar()
  await Promise.all(frameworks.map(verify))
  assert.deepEqual(failures, [])
  console.log('Verified ' + pages.length + ' docs examples across ' + frameworks.length + ' frameworks.')
} finally {
  await browser.close()
  server.stop()
}
