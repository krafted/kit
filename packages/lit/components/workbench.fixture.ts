import './field/field'
import './dialog/dialog'
import './accordion/accordion'
import './button/button'
import './command/command'
import './composer/composer'
import './context-menu/context-menu'
import './crossfade/crossfade'
import './menu/menu'
import './questionnaire/questionnaire'
import './segmented-control/segmented-control'
import './selection-group/selection-group'
import './shimmer/shimmer'
import './table/table'
import './suggestion-menu/suggestion-menu'
import './tabs/tabs'
import './toolbar/toolbar'
import './popover/popover'
import './tooltip/tooltip'
import './truncate/truncate'
import './turn-trail/turn-trail'
import { commands, questions, suggestions, filename, quote } from '../../core/lib/workbench-fixture'
import { render, html } from 'lit'
export function mountWorkbench(host: HTMLElement) {
  return (label: string) =>
    render(
      html`${controls()} ${navigation()}
        <section id="text">
          <kit-crossfade .text=${label}></kit-crossfade>
          <kit-table
            ><table>
              <tbody>
                <tr>
                  <td>Preview</td>
                </tr>
              </tbody>
            </table></kit-table
          ><kit-shimmer>Rendering…</kit-shimmer>
          <kit-truncate variant="ellipsis" position="middle">${filename}</kit-truncate>
          <kit-selection-group @selection-action=${(event: CustomEvent<string>) => quote(event.detail)}
            ><p>Selected words</p>
            <kit-selection-toolbar
              ><kit-selection-action>Quote</kit-selection-action></kit-selection-toolbar
            ></kit-selection-group
          >
        </section>
        <section><kit-command .items=${commands}></kit-command></section>
        <section><kit-questionnaire .questions=${questions}></kit-questionnaire></section>
        ${draft()} ${trail()}`,
      host,
    )
}

function controls() {
  return html`<section id="controls">
    <kit-dialog
      ><kit-dialog-trigger>Show note</kit-dialog-trigger
      ><kit-dialog-content
        ><kit-dialog-title>Note</kit-dialog-title
        ><kit-dialog-close>Done</kit-dialog-close></kit-dialog-content
      ></kit-dialog
    >
    <kit-field
      ><label>Contact<input name="contact" type="email" required /></label
    ></kit-field>
    <kit-accordion><kit-accordion-item label="Summary">Read more</kit-accordion-item></kit-accordion>
    <kit-toolbar label="Zoom"
      ><button type="button">Less</button><button type="button">More</button></kit-toolbar
    >
    <kit-popover
      ><button data-show-details type="button">Details</button
      ><kit-popover-content>More information</kit-popover-content></kit-popover
    >
    <kit-tooltip
      ><kit-button>Save</kit-button><kit-tooltip-content>Save changes</kit-tooltip-content></kit-tooltip
    >
    <kit-button disabled>Locked</kit-button>
    <kit-menu
      ><kit-menu-trigger>Actions</kit-menu-trigger
      ><kit-menu-content
        ><kit-menu-item>Copy</kit-menu-item><kit-menu-item disabled>Move</kit-menu-item></kit-menu-content
      ></kit-menu
    >
    <kit-context-menu
      ><kit-context-menu-trigger>Project</kit-context-menu-trigger
      ><kit-menu-content><kit-menu-item>Archive</kit-menu-item></kit-menu-content></kit-context-menu
    >
  </section>`
}

function navigation() {
  return html`<section>
    <kit-segmented-control default-value="list" label="View">
      <kit-segment value="list">List</kit-segment><kit-segment disabled value="table">Table</kit-segment
      ><kit-segment value="grid">Grid</kit-segment></kit-segmented-control
    >
    <kit-tabs variant="underline"
      ><kit-tabs-list label="Workspace"
        ><kit-tabs-trigger value="files">Files</kit-tabs-trigger
        ><kit-tabs-trigger value="notes">Notes</kit-tabs-trigger></kit-tabs-list
      >
      <kit-tabs-content value="files">Files</kit-tabs-content
      ><kit-tabs-content value="notes">Notes</kit-tabs-content></kit-tabs
    >
  </section>`
}

function draft() {
  return html`<section id="draft">
    <kit-composer
      ><kit-composer-addon
        ><kit-suggestion-menu .items=${suggestions}></kit-suggestion-menu></kit-composer-addon
      ><kit-composer-box
        ><kit-composer-input label="Prompt"></kit-composer-input
        ><kit-composer-toolbar
          ><kit-composer-action></kit-composer-action></kit-composer-toolbar></kit-composer-box
    ></kit-composer>
  </section>`
}

function trail() {
  return html`<section id="trail">
    <div id="history">
      <div data-turn-id="sky">Sky</div>
      <div data-turn-id="sea">Sea</div>
    </div>
    <kit-turn-trail viewport-id="history"
      ><kit-turn-segment value="sky" label="Sky">Sky photo</kit-turn-segment
      ><kit-turn-segment value="sea" label="Sea">Sea photo</kit-turn-segment></kit-turn-trail
    >
  </section>`
}
