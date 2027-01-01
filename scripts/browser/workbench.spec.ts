import { defaultActions } from '@antithesishq/bombadil/browser/defaults'
import { always } from '@antithesishq/bombadil'
import { actions, extract, registerCustomAction } from '@antithesishq/bombadil/browser'
export {
  noUncaughtExceptions,
  noUnhandledPromiseRejections,
  noConsoleErrors,
  noHttpErrorCodes,
} from '@antithesishq/bombadil/browser/defaults'

const mounted = extract(({ document }) => document.querySelector('main[data-ready]') !== null)
const rows = extract(
  ({ document }) => document.querySelectorAll('[data-queue-item] [data-queue-handle]').length,
)
const locked = extract(
  ({ document }) => document.querySelector<HTMLInputElement>('input[aria-label="Locked"]')?.checked ?? false,
)
const dialogs = extract(({ document }) => document.querySelectorAll('dialog.kit-lightbox[open]').length)
const unnamed = extract(
  ({ document }) =>
    document.querySelector('dialog[data-dialog-content][open]:not([aria-labelledby])') !== null,
)
export const namedDialog = always(() => !unnamed.current)
const expanded = extract(
  ({ document }) => document.querySelectorAll('[data-accordion=single] details[open]').length,
)
export const oneDisclosure = always(() => expanded.current <= 1)
const selected = extract(
  ({ document }) => document.querySelectorAll('dialog.kit-lightbox[open] [aria-current="true"]').length,
)
export const queueIntact = always(() => !mounted.current || rows.current === 2)
export const disabledSwitch = always(() => !locked.current)
export const singleViewer = always(() => dialogs.current <= 1)
export const oneCurrentThumbnail = always(() => selected.current === dialogs.current)

// Tab, Enter, Escape, Space and arrow keys exercise focus and keyboard controls.
export const keyboard = actions(() =>
  !mounted.current ? ['Wait'] : [9, 13, 27, 32, 37, 38, 39, 40].map((code) => ({ PressKey: { code } })),
)
export const interactions = defaultActions.filter(() => mounted.current)
const exercise = registerCustomAction('exercise', async (document, window, name: string) => {
  document.dispatchEvent(new CustomEvent('exercise', { detail: name }))
})
export const targeted = actions(() =>
  mounted.current ? ['context', 'select', 'hover', 'change', 'suggest'].map((name) => exercise(name)) : [],
)

const tab = extract(
  ({ document }) =>
    document.querySelector('[role=tab][aria-selected=true]')?.getAttribute('data-value') ?? null,
)
const panel = extract(
  ({ document }) =>
    document.querySelector('[role=tabpanel]:not([hidden])')?.getAttribute('data-value') ?? null,
)
const activeTabs = extract(
  ({ document }) => document.querySelectorAll('[role=tab][aria-selected=true]').length,
)
const panels = extract(({ document }) => document.querySelectorAll('[role=tabpanel]:not([hidden])').length)
const activeSegments = extract(
  ({ document }) => document.querySelectorAll('[role=radio][aria-checked=true]:enabled').length,
)
const activeTurns = extract(
  ({ document }) => document.querySelectorAll('[data-turn-trail] button[aria-current]').length,
)
const pages = extract(({ document }) => document.querySelectorAll('[data-q-page]:not([hidden])').length)
const disabledSelected = extract(
  ({ document }) =>
    !!document.querySelector(
      '[data-answer]:disabled[aria-pressed=true],[aria-disabled=true][aria-selected=true],[role=radio]:disabled[aria-checked=true]',
    ),
)
const activeCommands = extract(
  ({ document }) => document.querySelectorAll('[data-command] [aria-selected=true]').length,
)
const activeSuggestions = extract(
  ({ document }) => document.querySelectorAll('[data-suggestions] [aria-selected=true]').length,
)
export const tabMatchesPanel = always(() => !mounted.current || tab.current === panel.current)
export const oneTab = always(() => !mounted.current || activeTabs.current === 1)
export const onePanel = always(() => !mounted.current || panels.current === 1)
export const oneSegment = always(() => !mounted.current || activeSegments.current === 1)
export const oneTurn = always(() => activeTurns.current <= 1)
export const oneQuestion = always(() => !mounted.current || pages.current === 1)
export const skipDisabled = always(() => !disabledSelected.current)
export const singleCommand = always(() => activeCommands.current <= 1)
export const singleSuggestion = always(() => activeSuggestions.current <= 1)
