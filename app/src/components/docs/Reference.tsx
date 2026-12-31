export function Reference() {
  return (
    <>
      <h2 id="api-reference">API reference</h2>
      <p>
        Set these props on <code>Composer.Root</code>. In Lit, set <code>working</code> and listen for{' '}
        <code>stop</code> on <code>kit-composer</code>.
      </p>
      <PropsTable />
      <Details />
    </>
  )
}
function PropsTable() {
  return (
    <table aria-label="Composer props">
      <thead>
        <tr>
          <th>Prop</th>
          <th>Type</th>
          <th>Default</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <code>size</code>
          </td>
          <td>
            <code>"default" | "compact"</code>
          </td>
          <td>
            <code>"default"</code>
          </td>
        </tr>
        <tr>
          <td>
            <code>glow</code>
          </td>
          <td>
            <code>boolean</code>
          </td>
          <td>
            <code>true</code>
          </td>
        </tr>
        <tr>
          <td>
            <code>onStop</code>
          </td>
          <td>
            <code>() =&gt; void</code>
          </td>
          <td>—</td>
        </tr>
      </tbody>
    </table>
  )
}
function Details() {
  return (
    <>
      <h3>Compact mode</h3>
      <p>
        Set <code>size="compact"</code> to start with a single row. As you type, the field grows above the
        toolbar for up to eight lines before scrolling. Clear the text to collapse it. In both sizes, a fade
        at the top or bottom indicates more text in that direction.
      </p>
      <h3>Attachments</h3>
      <p>
        To preview attachments, install <a href="/docs/lightbox">Lightbox</a> and put a{' '}
        <code>Lightbox.Root</code> with the class <code>ak-attachments</code> before{' '}
        <code>Composer.Input</code> inside <code>Composer.Box</code>. Add one <code>Lightbox.Trigger</code>{' '}
        per image or video, with a thumbnail inside. Omit the group when the draft has no attachments. Try the
        plus button above to select local files.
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
          <kbd>Tab</kbd> completes a highlighted suggestion after a shortcut and search text. Otherwise it
          moves between controls.
        </li>
      </ul>
    </>
  )
}
