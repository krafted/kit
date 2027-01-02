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
import { render } from 'solid-js/web'
import { createSignal } from 'solid-js'
export function mountWorkbench(host: HTMLElement) {
  const [label, set] = createSignal('Ready')
  render(
    () => (
      <>
        {controls()}
        {navigation()}
        <section id="text">
          <Crossfade>{label()}</Crossfade>
          <Table>
            <tbody>
              <tr>
                <td>Preview</td>
              </tr>
            </tbody>
          </Table>
          <Shimmer>Rendering…</Shimmer>
          <Truncate variant="ellipsis" position="middle">
            {filename}
          </Truncate>
          <SelectionGroup.Root>
            <p>Selected words</p>
            <SelectionGroup.Toolbar>
              <SelectionGroup.Action onClick={quote}>Quote</SelectionGroup.Action>
            </SelectionGroup.Toolbar>
          </SelectionGroup.Root>
        </section>
        <section>
          <Command items={commands} />
        </section>
        <section>
          <Questionnaire questions={questions} />
        </section>
        {draft()}
        {trail()}
      </>
    ),
    host,
  )
  return set
}

function controls() {
  return (
    <section id="controls">
      <Dialog.Root>
        <Dialog.Trigger>Show note</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>Note</Dialog.Title>
          <Dialog.Close>Done</Dialog.Close>
        </Dialog.Content>
      </Dialog.Root>
      <Field>
        <label>
          Contact
          <input name="contact" type="email" required />
        </label>
      </Field>
      <Accordion.Root>
        <Accordion.Item label="Summary">Read more</Accordion.Item>
      </Accordion.Root>
      <Toolbar.Root aria-label="Zoom">
        <button type="button">Less</button>
        <button type="button">More</button>
      </Toolbar.Root>
      <Popover.Root>
        <button type="button" data-show-details="">
          Details
        </button>
        <Popover.Content>More information</Popover.Content>
      </Popover.Root>
      <Tooltip.Root>
        <Button>Save</Button>
        <Tooltip.Content>Save changes</Tooltip.Content>
      </Tooltip.Root>
      <Button disabled>Locked</Button>
      <Menu.Root>
        <Menu.Trigger>Actions</Menu.Trigger>
        <Menu.Content>
          <Menu.Item>Copy</Menu.Item>
          <Menu.Item disabled>Move</Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <ContextMenu.Root>
        <ContextMenu.Trigger>Project</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item>Archive</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </section>
  )
}

function navigation() {
  return (
    <section>
      <SegmentedControl.Root defaultValue="list" aria-label="View">
        <SegmentedControl.Item value="list">List</SegmentedControl.Item>
        <SegmentedControl.Item disabled value="table">
          Table
        </SegmentedControl.Item>
        <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
      </SegmentedControl.Root>
      <Tabs.Root variant="underline">
        <Tabs.List aria-label="Workspace">
          <Tabs.Trigger value="files">Files</Tabs.Trigger>
          <Tabs.Trigger value="notes">Notes</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="files">Files</Tabs.Content>
        <Tabs.Content value="notes">Notes</Tabs.Content>
      </Tabs.Root>
    </section>
  )
}

function draft() {
  return (
    <section id="draft">
      <Composer.Root>
        <Composer.Addon>
          <SuggestionMenu items={suggestions} />
        </Composer.Addon>
        <Composer.Box>
          <Composer.Input aria-label="Prompt" />
          <Composer.Toolbar>
            <Composer.Action />
          </Composer.Toolbar>
        </Composer.Box>
      </Composer.Root>
    </section>
  )
}

function trail() {
  return (
    <section id="trail">
      <div id="history">
        <div data-turn-id="sky">Sky</div>
        <div data-turn-id="sea">Sea</div>
      </div>
      <TurnTrail.Root viewportId="history">
        <TurnTrail.Segment value="sky" label="Sky">
          Sky photo
        </TurnTrail.Segment>
        <TurnTrail.Segment value="sea" label="Sea">
          Sea photo
        </TurnTrail.Segment>
      </TurnTrail.Root>
    </section>
  )
}
