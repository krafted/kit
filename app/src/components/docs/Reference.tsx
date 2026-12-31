import { ApiReference } from './components/api/ApiReference'
export function Reference() {
  return (
    <>
      <ApiReference component="composer" />
      <Details />
    </>
  )
}
function Details() {
  return (
    <>
      <h3>Compact mode</h3>
      <p>
        Set <code>size="compact"</code> to start with a single row. As you type, the field grows above the
        toolbar for up to eight lines before scrolling. Wrap leading toolbar controls in{' '}
        <code>span.ak-tools</code> to place them before the empty field. Clear the text to collapse it. In
        both sizes, a fade at the top or bottom indicates more text in that direction.
      </p>
      <Completions />
      <ContextDetails />
      <h3>Attachments</h3>
      <p>
        To preview attachments, install <a href="/docs/lightbox">Lightbox</a> and put a{' '}
        <code>Lightbox.Root</code> with the class <code>ak-attachments</code> before{' '}
        <code>Composer.Input</code> inside <code>Composer.Box</code>. Add one <code>Lightbox.Trigger</code>{' '}
        per image or video, with a thumbnail inside. Omit the group when the draft has no attachments. Set
        Attachments to On to preview two photos or use the plus button to select local files. For removal,
        wrap each thumbnail in <code>span.ak-attachment</code> and put a named
        <code> button.ak-remove</code> beside the trigger. Use <code>type="button"</code> and remove the item
        from your draft on click.
      </p>
      <h3>Suggestions</h3>
      <p>
        Install the <a href="/docs/suggestion-menu">suggestion menu</a> and place it in{' '}
        <code>Composer.Addon</code> to enable the @, / and $ shortcuts in the preview.
      </p>
      <h3>Placeholder</h3>
      <p>
        The empty field crossfades to “Queue a follow-up message…” during a turn. Set <code>placeholder</code>{' '}
        on <code>Composer.Input</code> to supply your own text.
      </p>
      <h3>Active glow</h3>
      <p>
        Set <code>glow</code> to false to disable the effect. It uses the theme’s <code>--accent</code> color,
        falling back to blue. During a turn the glow travels around the border every four seconds. Reduced
        motion keeps the outline still.
      </p>
      <Accessibility />
    </>
  )
}
function ContextDetails() {
  return (
    <>
      <h3>Context and cost</h3>
      <p>
        Place <code>Composer.Context</code> before <code>Composer.Action</code> in the toolbar. In Lit, use{' '}
        <code>kit-composer-context</code> with a <code>.usage</code> property. Omit the component to hide the
        ring.
      </p>
      <p>
        Pass <code>usage</code> with a token <code>capacity</code> and a list of <code>segments</code>. Each
        segment has a <code>label</code>, a token count in <code>tokens</code> and an optional CSS{' '}
        <code>color</code>. The ring turns red at 90% by default. Set <code>warningAt</code> to a fraction
        between 0 and 1 to change that threshold.
      </p>
      <p>
        Supply <code>totalTokens</code> and a formatted <code>cost</code> string to show session totals.
        Hover, focus or tap the ring to inspect the breakdown. Press Escape to close it.
      </p>
    </>
  )
}
function Accessibility() {
  return (
    <>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Use <code>aria-label</code> for the field and toolbar buttons, and <code>aria-describedby</code> for
        help text. In Lit, use <code>label</code> and <code>description-id</code>. Announce queue changes in a
        status region.
      </p>
      <ul>
        <li>
          <kbd>Enter</kbd> accepts the highlighted suggestion or, when the menu is closed, submits a message
          or queues a follow-up.
        </li>
        <li>
          <kbd>Shift</kbd> + <kbd>Enter</kbd> inserts a line break.
        </li>
        <li>
          <kbd>Tab</kbd> accepts the highlighted menu item or inline suggestion. Otherwise it moves between
          controls.
        </li>
      </ul>
    </>
  )
}

function Completions() {
  return (
    <>
      <h3>Inline suggestions and typing</h3>
      <p>
        Focus the empty example or type “Rev”, then press <kbd>Tab</kbd>. Set <code>suggestion</code> on{' '}
        <code>Composer.Root</code> to the remaining text, such as “iew the latest changes”. Update it with the
        draft and clear it when there is no match. Suggestions appear even before focus. Focus the input with
        the caret at the end to accept one. An open suggestion menu takes priority.
      </p>
      <p>
        Enable <code>typeToFocus</code> (<code>type-to-focus</code> in Lit) on one composer to start a draft
        when typing on the page. It defaults to off and leaves other controls and keyboard shortcuts alone.
      </p>
    </>
  )
}
