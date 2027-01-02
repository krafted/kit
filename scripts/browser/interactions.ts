import type { Page, Locator } from 'playwright'
import assert from 'node:assert/strict'

type Action = (target: Locator, page: Page) => Promise<void>
type Step = [string, string, Action, string?]
const click: Action = async (target) => target.click()
const hover: Action = async (target) => target.hover()
const focus: Action = async (target, page) => {
  await page.keyboard.press('Tab')
  await target.focus()
  assert.ok(await target.evaluate((el) => el.matches(':focus-visible')))
}
// Capture the changed toolbar value after the transient pointer tooltip closes.
const toolbarAction: Action = async (target, page) => {
  await target.click()
  await page.mouse.move(0, 0)
  await page.locator('[role=tooltip]:popover-open').first().waitFor({ state: 'hidden' })
}
const press =
  (key: string): Action =>
  async (target) =>
    target.press(key)
const open = ':popover-open'
const scenarios: Record<string, Step[]> = {
  field: [
    ['focus', 'input[type=email]', focus],
    [
      'invalid',
      'input[type=email]',
      async (el) => {
        await el.fill('invalid')
        await el.blur()
      },
    ],
    ['checked', 'input[type=checkbox]', click, 'input[type=checkbox]:checked'],
  ],
  accordion: [
    ['focus', 'summary', focus],
    ['expanded', 'summary', click, '[data-accordion-item][open]'],
  ],
  dialog: [['open', '[data-dialog-trigger]', press('Enter'), 'dialog[open]']],
  button: [
    ['hover', 'button', hover],
    ['focus', 'button', focus],
  ],
  menu: [
    ['open', 'button', click, '[role=menu]:popover-open'],
    ['next', '[role=menuitem]', press('ArrowDown'), '[role=menu]:popover-open'],
  ],
  'context-menu': [
    [
      'open',
      '[role=button]',
      async (el) => el.click({ button: 'right', position: { x: 24, y: 16 } }),
      '[role=menu]:popover-open',
    ],
  ],
  'selection-group': [['selected', 'button:has-text("Select text")', click, open]],
  crossfade: [['changed', '.publish-state', click, '[role=status]:has-text("Published")']],
  table: [
    ['column', 'thead th', hover],
    ['row', 'tbody td', hover],
  ],
  shimmer: [['paused', 'button[aria-label="Pause shimmer"]', click, 'button[aria-label="Play shimmer"]']],
  tabs: [
    ['preview', '[role=tab]', hover, open],
    ['selected', '[role=tab]', click, '[role=tabpanel]:visible:has-text("README.md")'],
  ],
  'turn-trail': [['preview', 'button[data-value="12"]', hover, open]],
  truncate: [['hover', '.truncate-preview [tabindex]', hover]],
  questionnaire: [
    ['hover', 'button[aria-label="1. Dark"]', hover],
    ['next', 'button[aria-label="Next question"]', click, '[aria-label^="2 of"]'],
  ],
  queue: [
    [
      'reordered',
      'button[aria-label^="Move"]',
      press('ArrowDown'),
      '[data-queue-status]:has-text("Moved to position 2")',
    ],
  ],
  lightbox: [
    ['open', '[data-lightbox-trigger]', click, 'dialog[open]'],
    ['next', '[data-lightbox-trigger]', async (_, page) => page.keyboard.press('ArrowRight'), 'dialog[open]'],
  ],
  highlight: [['filtered', 'input', async (el) => el.fill('note'), 'mark']],
  slider: [
    ['focus', 'input', focus],
    ['end', 'input', press('End')],
    [
      'pressed',
      'input',
      async (el, page) => {
        await el.hover()
        await page.mouse.down()
        await page.waitForFunction(
          () => getComputedStyle(document.querySelector('.kit-slider-thumb')!, '::before').opacity === '0',
        )
      },
    ],
    ['released', 'input', async (_, page) => page.mouse.up(), '.kit-slider:not([data-pressed])'],
  ],
  toggle: [
    ['focus', 'input', focus],
    ['off', 'label', click, 'input:not(:checked)'],
  ],
  'suggestion-menu': [
    [
      'filtered',
      '.ak-editor',
      async (el, page) => {
        await el.click()
        await el.press('End')
        await page.keyboard.type(' @map')
      },
      '[role=option]',
    ],
  ],
  glass: [['moved', 'button', press('ArrowRight')]],
  toolbar: [
    [
      'zoom',
      'button[aria-label="Zoom in"]',
      toolbarAction,
      'button[aria-label="Reset zoom"]:has-text("125%")',
    ],
    ['grid', 'button[aria-label=Grid]', toolbarAction, 'button[aria-label=Grid][aria-pressed=true]'],
  ],
  popover: [['open', 'button', click, '[data-kit-popover]:popover-open']],
  tooltip: [['open', 'button', hover, '[role=tooltip]:popover-open']],
  'segmented-control': [
    ['hover', '[role=radio]:has-text("Grid")', hover],
    ['selected', '[role=radio]:has-text("Grid")', click, '[role=radio][aria-checked=true]:has-text("Grid")'],
  ],
  command: [
    ['next', 'input', press('ArrowDown'), '[aria-selected=true]:has-text("Delete thread")'],
    ['filtered', 'input', async (el) => el.fill('dsys'), '[role=option]:has-text("Search workspace")'],
  ],
}
function panel(result: string | undefined) {
  if (/:popover-open|dialog\[open\]/.test(String(result))) return result
}
export async function interactions(
  name: string,
  pages: Page[],
  snapshot: (name: string, overlay?: string) => Promise<void>,
) {
  // Badge and Kbd render static content. Composer has its own multi-step flow.
  if (['composer', 'badge', 'kbd'].includes(name)) return
  for (const [state, selector, action, result] of scenarios[name]) {
    const overlay = panel(result)
    await Promise.all(
      pages.map(async (page) => {
        const stage = page.locator('article .example').first()
        await action(stage.locator(selector).first(), page)
        if (result) await page.locator(result).first().waitFor({ state: 'attached' })
      }),
    )
    await snapshot(name + '-' + state, overlay)
  }
}
