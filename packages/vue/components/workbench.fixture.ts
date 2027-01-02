import { Field } from './field/field'
import { Dialog } from './dialog/dialog'
import { Accordion } from './accordion/accordion'
import { Button } from './button/button'
import { Command } from './command/command'
import { Composer } from './composer/composer'
import { ContextMenu } from './context-menu/context-menu'
import { Crossfade } from './crossfade/crossfade'
import { Menu } from './menu/menu'
import { Questionnaire } from './questionnaire/questionnaire'
import { SegmentedControl } from './segmented-control/segmented-control'
import { SelectionGroup } from './selection-group/selection-group'
import { Shimmer } from './shimmer/shimmer'
import { Table } from './table/table'
import { SuggestionMenu } from './suggestion-menu/suggestion-menu'
import { Tabs } from './tabs/tabs'
import { Toolbar } from './toolbar/toolbar'
import { Popover } from './popover/popover'
import { Tooltip } from './tooltip/tooltip'
import { Truncate } from './truncate/truncate'
import { TurnTrail } from './turn-trail/turn-trail'
import { commands, questions, suggestions, filename, quote } from '../../core/lib/workbench-fixture'
import { createApp, h, ref } from 'vue'
function controls() {
  return h('section', { id: 'controls' }, [
    h(Dialog.Root, {}, () => [
      h(Dialog.Trigger, {}, () => 'Show note'),
      h(Dialog.Content, {}, () => [h(Dialog.Title, {}, () => 'Note'), h(Dialog.Close, {}, () => 'Done')]),
    ]),
    h(Field, {}, () =>
      h('label', ['Contact', h('input', { name: 'contact', type: 'email', required: true })]),
    ),
    h(Accordion.Root, {}, () => h(Accordion.Item, { label: 'Summary' }, () => 'Read more')),
    h(Toolbar.Root, { 'aria-label': 'Zoom' }, () => [
      h('button', { type: 'button' }, 'Less'),
      h('button', { type: 'button' }, 'More'),
    ]),
    h(Popover.Root, {}, () => [
      h('button', { type: 'button', 'data-show-details': '' }, 'Details'),
      h(Popover.Content, {}, () => 'More information'),
    ]),
    h(Tooltip.Root, {}, () => [h(Button, {}, () => 'Save'), h(Tooltip.Content, {}, () => 'Save changes')]),
    h(Button, { disabled: true }, () => 'Locked'),
    h(Menu.Root, {}, () => [
      h(Menu.Trigger, {}, () => 'Actions'),
      h(Menu.Content, {}, () => [
        h(Menu.Item, {}, () => 'Copy'),
        h(Menu.Item, { disabled: true }, () => 'Move'),
      ]),
    ]),
    h(ContextMenu.Root, {}, () => [
      h(ContextMenu.Trigger, {}, () => 'Project'),
      h(ContextMenu.Content, {}, () => h(ContextMenu.Item, {}, () => 'Archive')),
    ]),
  ])
}
function navigation() {
  return h('section', [
    h(SegmentedControl.Root, { defaultValue: 'list', 'aria-label': 'View' }, () => [
      h(SegmentedControl.Item, { value: 'list' }, () => 'List'),
      h(SegmentedControl.Item, { value: 'table', disabled: true }, () => 'Table'),
      h(SegmentedControl.Item, { value: 'grid' }, () => 'Grid'),
    ]),
    h(Tabs.Root, { variant: 'underline' }, () => [
      h(Tabs.List, { 'aria-label': 'Workspace' }, () => [
        h(Tabs.Trigger, { value: 'files' }, () => 'Files'),
        h(Tabs.Trigger, { value: 'notes' }, () => 'Notes'),
      ]),
      h(Tabs.Content, { value: 'files' }, () => 'Files'),
      h(Tabs.Content, { value: 'notes' }, () => 'Notes'),
    ]),
  ])
}
function text(label: string) {
  return h('section', { id: 'text' }, [
    h(Crossfade, {}, () => label),
    h(Table, {}, () => h('tbody', h('tr', h('td', 'Preview')))),
    h(Shimmer, {}, () => 'Rendering…'),
    h(Truncate, { variant: 'ellipsis', position: 'middle' }, () => filename),
    h(SelectionGroup.Root, {}, () => [
      h('p', 'Selected words'),
      h(SelectionGroup.Toolbar, {}, () => h(SelectionGroup.Action, { onClick: quote }, () => 'Quote')),
    ]),
  ])
}
function draft() {
  return h(
    'section',
    { id: 'draft' },
    h(Composer.Root, {}, () => [
      h(Composer.Addon, {}, () => h(SuggestionMenu, { items: suggestions })),
      h(Composer.Box, {}, () => [
        h(Composer.Input, { 'aria-label': 'Prompt' }),
        h(Composer.Toolbar, {}, () => h(Composer.Action)),
      ]),
    ]),
  )
}
function trail() {
  return h('section', { id: 'trail' }, [
    h('div', { id: 'history' }, [
      h('div', { 'data-turn-id': 'sky' }, 'Sky'),
      h('div', { 'data-turn-id': 'sea' }, 'Sea'),
    ]),
    h(TurnTrail.Root, { viewportId: 'history' }, () => [
      h(TurnTrail.Segment, { value: 'sky', label: 'Sky' }, () => 'Sky photo'),
      h(TurnTrail.Segment, { value: 'sea', label: 'Sea' }, () => 'Sea photo'),
    ]),
  ])
}
export function mountWorkbench(host: HTMLElement) {
  const label = ref('Ready')
  createApp(() => [
    controls(),
    navigation(),
    text(label.value),
    h('section', [h(Command, { items: commands })]),
    h('section', [h(Questionnaire, { questions })]),
    draft(),
    trail(),
  ]).mount(host)
  return (value: string) => {
    label.value = value
  }
}
